"""Launch the site API using Foundation selected by config/site.json.

    PYTHONPATH=<site>/_modules/py python3 <site>/web/run.py

The launcher interpreter must provide pyprocess naming dependencies. The live
suite exercises this exact python3 command, not the Foundation test interpreter.
"""

from pypaths import add_module_path

add_module_path()

from pyconfig import get_raw_environment
from pylogger import close_log, init_log, log
from pypaths import join_path_list
from pyprocess import run_inherited, set_process_name
from site_settings import load_settings


def main() -> int:
    settings = load_settings()
    init_log(settings.launcher_log_file)
    init_log(settings.launcher_log_file, target_name="pyprocess")
    name = set_process_name(settings.launcher_process_name)
    log(f"Launcher process named (comm={name.comm}, title={name.title})", "info")
    command = [
        settings.foundation_uvicorn,
        "main:build_app",
        "--factory",
        "--app-dir", settings.web_dir,
        "--host", settings.api_host,
        "--port", str(settings.api_port),
    ]
    log(
        f"Starting API (host={settings.api_host}, port={settings.api_port}, "
        f"foundation_dir={settings.foundation_dir})",
        "info",
    )
    environment = get_raw_environment()
    environment["PYTHONPATH"] = join_path_list([settings.modules_python, settings.foundation_backend_dir])
    try:
        code = run_inherited(command, env=environment, cwd=settings.web_dir)
    except OSError as error:
        log(
            f"API launch failed (command={settings.foundation_uvicorn}, error_type={type(error).__name__})",
            "error",
        )
        close_log()
        raise
    log(f"API exited (code={code})", "info" if code == 0 else "error")
    close_log()
    return code


if __name__ == "__main__":
    raise SystemExit(main())
