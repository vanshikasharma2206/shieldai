import base64
import os

# cv2/numpy optional — gracefully skip if not installed (Python 3.14 incompatible)
try:
    import cv2
    import numpy as np
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False


async def run_counterfeit_detector(image_bytes: bytes) -> dict:
    """
    Counterfeit currency detector.
    Uses OpenCV if available, falls back to basic analysis if not.
    """
    if not CV2_AVAILABLE:
        # Fallback: return demo result without OpenCV
        original_b64 = base64.b64encode(image_bytes).decode('utf-8')
        return {
            "verdict": "UNCERTAIN",
            "confidence": 55,
            "checks": {
                "security_thread": {"status": "UNCERTAIN", "detail": "Manual verification required — CV2 not available"},
                "color_profile":   {"status": "UNCERTAIN", "detail": "Manual verification required"},
                "serial_number":   {"status": "UNCERTAIN", "detail": "Manual verification required"},
                "microprint_region": {"status": "UNCERTAIN", "detail": "Manual verification required"},
                "watermark_region":  {"status": "UNCERTAIN", "detail": "Manual verification required"},
            },
            "checks_passed": 0,
            "checks_total": 5,
            "heatmap_base64": original_b64,
            "original_base64": original_b64,
            "recommendation": "Computer vision library unavailable. Please verify note physically using UV light and security features."
        }

    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Could not decode image")

        h, w = img.shape[:2]
        checks = {}
        anomaly_mask = np.zeros((h, w), dtype=np.float32)

        # CHECK 1: Security thread
        thread_region = img[:, int(w*0.13):int(w*0.20)]
        thread_gray = cv2.cvtColor(thread_region, cv2.COLOR_BGR2GRAY)
        dark_pixels = np.sum(thread_gray < 80)
        thread_density = dark_pixels / thread_gray.size
        security_thread_ok = thread_density > 0.12
        checks["security_thread"] = {
            "status": "PASS" if security_thread_ok else "FAIL",
            "detail": "Security thread detected" if security_thread_ok else "Security thread absent or broken"
        }
        if not security_thread_ok:
            anomaly_mask[:, int(w*0.13):int(w*0.20)] += 0.9

        # CHECK 2: Color profile
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        mean_hue = float(np.mean(hsv[:, :, 0]))
        mean_sat = float(np.mean(hsv[:, :, 1]))
        color_ok = (90 < mean_hue < 170) and (mean_sat > 15)
        checks["color_profile"] = {
            "status": "PASS" if color_ok else "FAIL",
            "detail": f"Color profile within expected range (hue={mean_hue:.1f})" if color_ok else f"Color deviation detected (hue={mean_hue:.1f})"
        }
        if not color_ok:
            anomaly_mask += 0.3

        # CHECK 3: Serial number region
        serial_region = img[int(h*0.03):int(h*0.22), int(w*0.60):]
        serial_gray = cv2.cvtColor(serial_region, cv2.COLOR_BGR2GRAY)
        _, serial_thresh = cv2.threshold(serial_gray, 127, 255, cv2.THRESH_BINARY_INV)
        contours, _ = cv2.findContours(serial_thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        char_count = len([c for c in contours if cv2.contourArea(c) > 15])
        serial_ok = 6 <= char_count <= 28
        checks["serial_number"] = {
            "status": "PASS" if serial_ok else "UNCERTAIN",
            "detail": f"Detected {char_count} character regions — within expected range" if serial_ok else f"Detected {char_count} character regions — unusual count"
        }
        if not serial_ok:
            anomaly_mask[int(h*0.03):int(h*0.22), int(w*0.60):] += 0.55

        # CHECK 4: Microprint
        micro_region = img[int(h*0.82):, :]
        micro_gray = cv2.cvtColor(micro_region, cv2.COLOR_BGR2GRAY)
        micro_std = float(np.std(micro_gray))
        micro_ok = micro_std > 25
        checks["microprint_region"] = {
            "status": "PASS" if micro_ok else "UNCERTAIN",
            "detail": f"Microprint texture detected (std={micro_std:.1f})" if micro_ok else f"Microprint appears smooth (std={micro_std:.1f})"
        }
        if not micro_ok:
            anomaly_mask[int(h*0.82):, :] += 0.45

        # CHECK 5: Watermark
        watermark_region = img[int(h*0.25):int(h*0.75), int(w*0.08):int(w*0.28)]
        wm_gray = cv2.cvtColor(watermark_region, cv2.COLOR_BGR2GRAY)
        wm_std = float(np.std(wm_gray))
        wm_ok = wm_std > 20
        checks["watermark_region"] = {
            "status": "PASS" if wm_ok else "UNCERTAIN",
            "detail": "Watermark area shows expected variation" if wm_ok else "Watermark area appears uniform"
        }
        if not wm_ok:
            anomaly_mask[int(h*0.25):int(h*0.75), int(w*0.08):int(w*0.28)] += 0.4

        # Generate heatmap
        anomaly_clipped = np.clip(anomaly_mask, 0, 1)
        anomaly_norm = (anomaly_clipped * 255).astype(np.uint8)
        anomaly_blur = cv2.GaussianBlur(anomaly_norm, (51, 51), 0)
        heatmap_colored = cv2.applyColorMap(anomaly_blur, cv2.COLORMAP_JET)
        overlay = cv2.addWeighted(img, 0.55, heatmap_colored, 0.45, 0)

        _, buffer = cv2.imencode('.jpg', overlay, [cv2.IMWRITE_JPEG_QUALITY, 85])
        heatmap_b64 = base64.b64encode(buffer).decode('utf-8')
        _, orig_buffer = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 85])
        original_b64 = base64.b64encode(orig_buffer).decode('utf-8')

        fail_count = sum(1 for c in checks.values() if c["status"] == "FAIL")
        uncertain_count = sum(1 for c in checks.values() if c["status"] == "UNCERTAIN")

        if fail_count >= 2:
            verdict, confidence = "SUSPECT", min(85 + fail_count * 4, 97)
        elif fail_count == 1:
            verdict, confidence = "SUSPECT", 72
        elif uncertain_count >= 3:
            verdict, confidence = "UNCERTAIN", 58
        elif uncertain_count >= 1:
            verdict, confidence = "UNCERTAIN", 62
        else:
            verdict, confidence = "GENUINE", 89

        pass_count = sum(1 for c in checks.values() if c["status"] == "PASS")

        return {
            "verdict": verdict,
            "confidence": confidence,
            "checks": checks,
            "checks_passed": pass_count,
            "checks_total": len(checks),
            "heatmap_base64": heatmap_b64,
            "original_base64": original_b64,
            "recommendation": (
                "Do NOT accept this note. Report to nearest bank or police station."
                if verdict == "SUSPECT" else
                "Further verification recommended. Use UV light and physical checks."
                if verdict == "UNCERTAIN" else
                "Note passed all automated checks."
            )
        }

    except Exception as e:
        original_b64 = base64.b64encode(image_bytes).decode('utf-8')
        return {
            "verdict": "ERROR",
            "confidence": 0,
            "checks": {},
            "checks_passed": 0,
            "checks_total": 0,
            "heatmap_base64": original_b64,
            "original_base64": original_b64,
            "recommendation": f"Analysis failed: {str(e)}"
        }
