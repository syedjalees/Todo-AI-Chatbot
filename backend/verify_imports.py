"""
Verify all required modules can be imported.
"""

import sys

modules_to_test = [
    'fastapi',
    'uvicorn',
    'sqlmodel',
    'jose',  # python-jose
    'passlib',
    'dotenv',  # python-dotenv
    'openai',
    'mcp',
    'psycopg2',
    'multipart',  # python-multipart
]

print("Verifying module imports...\n")

failed = []
for module in modules_to_test:
    try:
        __import__(module)
        print(f"[OK] {module}")
    except ImportError as e:
        print(f"[FAIL] {module}: {e}")
        failed.append(module)

print(f"\n{'='*50}")
if failed:
    print(f"[FAIL] {len(failed)} modules could not be imported")
    print(f"Failed modules: {', '.join(failed)}")
    sys.exit(1)
else:
    print(f"[SUCCESS] All {len(modules_to_test)} modules imported successfully")
    sys.exit(0)
