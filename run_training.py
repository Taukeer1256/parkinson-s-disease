"""
Training runner script - imports torch first to avoid DLL conflicts on Windows,
then runs the specified training pipeline.
"""
import os
import sys

# Force torch DLL directory resolution for Windows
torch_lib = os.path.join(os.path.dirname(sys.executable), '..', 'Lib', 'site-packages', 'torch', 'lib')
if os.path.isdir(torch_lib):
    os.add_dll_directory(os.path.abspath(torch_lib))

# Import torch FIRST to avoid DLL conflicts with imblearn/sklearn
import torch
print(f"[INFO] PyTorch {torch.__version__} loaded successfully (device: {'cuda' if torch.cuda.is_available() else 'cpu'})")

import importlib.util

def run_script(script_path):
    """Run a training script by loading it as a module."""
    spec = importlib.util.spec_from_file_location("__main__", script_path)
    module = importlib.util.module_from_spec(spec)
    # Set __file__ so the script can resolve relative paths
    module.__file__ = os.path.abspath(script_path)
    module.__name__ = "__main__"
    spec.loader.exec_module(module)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python run_training.py <script_path>")
        sys.exit(1)
    
    script = sys.argv[1]
    if not os.path.exists(script):
        print(f"Error: Script not found: {script}")
        sys.exit(1)
    
    print(f"[INFO] Running training script: {script}")
    run_script(script)
