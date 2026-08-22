import os
import sys
import glob
from pathlib import Path

# Ensure presentation_assets directory exists
ASSETS_DIR = Path("d:/SafeGrid/presentation_assets")
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

# 1. Try extracting frames from TrustMeBro.mp4
video_paths = [
    Path("d:/SafeGrid/VIDEO/TrustMeBro.mp4"),
    Path("d:/TrustMeBro.mp4"),
]

video_file = None
for vp in video_paths:
    if vp.exists():
        video_file = vp
        break

extracted_frames = []

if video_file:
    print(f"Found video at {video_file}, attempting frame extraction...")
    try:
        import cv2
        cap = cv2.VideoCapture(str(video_file))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        duration_sec = total_frames / fps
        print(f"Video duration: {duration_sec:.1f}s, total frames: {total_frames}")

        # Extract 6 key moments across the video
        timestamps = [0.10, 0.25, 0.40, 0.55, 0.70, 0.85]
        for idx, pct in enumerate(timestamps):
            frame_no = int(total_frames * pct)
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_no)
            ret, frame = cap.read()
            if ret:
                frame_path = ASSETS_DIR / f"video_frame_{idx+1}.jpg"
                cv2.imwrite(str(frame_path), frame)
                extracted_frames.append(frame_path)
                print(f"Extracted frame {idx+1} at {pct*100:.0f}% -> {frame_path}")
        cap.release()
    except Exception as e:
        print(f"OpenCV extraction exception: {e}")

# 2. Also look for artifact screenshots as fallbacks
if len(extracted_frames) < 4:
    artifacts_dir = Path(r"C:\Users\KIIT\.gemini\antigravity-ide\brain\ac6a49d3-a244-4482-9d24-cb2d861aaaf8")
    for img_path in artifacts_dir.glob("*.png"):
        extracted_frames.append(img_path)

print(f"Total available visual assets: {len(extracted_frames)}")
