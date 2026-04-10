import zipfile
import subprocess
import os
import sys

def run():
    print("Initializing environment...")
    sub_dir = "/app/submission"
    data_dir = "/app/data"
    
    os.makedirs(sub_dir, exist_ok=True)
    os.makedirs(data_dir, exist_ok=True)
    
    print("Unpacking submission...")
    try:
        with zipfile.ZipFile("/submission/model.zip", 'r') as zip_ref:
            zip_ref.extractall(sub_dir)
    except Exception as e:
        print(f"Failed to unpack submission: {e}", file=sys.stderr)
        sys.exit(1)
        
    print("Unpacking dataset...")
    try:
        with zipfile.ZipFile("/data/dataset.zip", 'r') as zip_ref:
            zip_ref.extractall(data_dir)
    except Exception as e:
        print(f"Failed to unpack dataset: {e}", file=sys.stderr)
        sys.exit(1)
        
    print("Running scoring script...")
    # Set PYTHONPATH to include submission directory for custom modules
    env = os.environ.copy()
    env["PYTHONPATH"] = f"{sub_dir}:{env.get('PYTHONPATH', '')}"
    
    try:
        # Running the organizer's score.py
        # It should receive paths to the unzipped files
        result = subprocess.run(
            ["python", "/scripts/score.py", "--submission", sub_dir, "--data", data_dir],
            capture_output=True,
            text=True,
            env=env
        )
        
        # Merge stdout/stderr for logging
        if result.stdout:
            print(result.stdout)
        if result.stderr:
            print(result.stderr, file=sys.stderr)
            
        sys.exit(result.returncode)
    except Exception as e:
        print(f"Scoring script execution failed: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    run()
