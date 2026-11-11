"""Launcher for pipeline modules, written to run under `python -I` (isolated mode).

    python -I pipeline/run.py audio.score --project-dir ... --public ... [asset ...]

Isolated mode ignores PYTHONPATH and the current directory (so a stray file in a folder can never shadow
a stdlib module). That means this launcher has to add the one trusted folder it lives in, explicitly.
"""
import os
import runpy
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if len(sys.argv) < 2:
    raise SystemExit('usage: run.py <module> [args...]   e.g. run.py audio.score --project-dir ...')
module = sys.argv.pop(1)
runpy.run_module(f'svf_pipeline.{module}', run_name='__main__', alter_sys=True)
