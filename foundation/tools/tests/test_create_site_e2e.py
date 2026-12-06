"""Regression checks for site copying and configuration. The template is a temporary directory:
Foundation's tools need no website to exist."""

from pypaths import add_module_path

add_module_path()

import json
import unittest
from pathlib import Path
from tempfile import mkdtemp

from pyconfig import get_env, get_raw_environment, get_temp_workspace
from pylogger import close_log, init_log
from pypaths import join_path
from pyprocess import run_command
from scaffold import ROOT_FILES, scaffold
from site_paths import creation_paths, evidence_paths

CONFIG = {
    "site": {"name": "Template", "context": "Foundation"},
    "foundation": {"dir": "../foundation"},
    "paths": {"site_root": "..", "runtime": ".runtime", "endpoints": "api/endpoints"},
}


class CreateSiteTests(unittest.TestCase):
    def setUp(self) -> None:
        self.root = Path(mkdtemp(prefix="site-tests-", dir=get_temp_workspace(create=True)))
        self.template = self.root / "template"
        (self.template / "config").mkdir(parents=True)
        (self.template / "config" / "site.json").write_text(json.dumps(CONFIG), encoding="utf-8")
        (self.template / "page.txt").write_text("page", encoding="utf-8")
        payload = self.template / ROOT_FILES
        (payload / "logs").mkdir(parents=True)
        (payload / "logs" / "README.md").write_text("srv.api.log\nsrv.launcher.log\n", encoding="utf-8")
        (payload / ".gitignore").write_text("logs/*\n!logs/README.md\n", encoding="utf-8")
        self.modules = self.root / "modules"
        self.modules.mkdir()
        self.site_root = self.root / "sites"
        self.site_root.mkdir()
        self.target = self.site_root / "mysite"
        self.paths = creation_paths(str(self.template), str(self.target), "../shared/foundation", str(self.modules))
        init_log(str(evidence_paths().log))

    def tearDown(self) -> None:
        close_log()

    def written_config(self) -> dict:
        return json.loads((self.target / "config" / "site.json").read_text(encoding="utf-8"))

    def test_copy_writes_name_and_foundation_dir_and_links_modules(self) -> None:
        name = 'Test "quoted" & site'
        scaffold(self.paths, name)
        self.assertEqual((self.target / "page.txt").read_text(), "page")
        config = self.written_config()
        self.assertEqual(config["site"]["name"], name)
        self.assertEqual(config["foundation"]["dir"], "../shared/foundation")
        self.assertEqual(config["site"]["context"], "Foundation")
        link = self.site_root / "_modules"
        self.assertTrue(link.is_symlink())
        self.assertEqual(link.resolve(), self.modules.resolve())

    def test_existing_modules_link_is_left_alone(self) -> None:
        link = self.site_root / "_modules"
        link.symlink_to(self.modules, target_is_directory=True)
        before = link.lstat().st_mtime_ns
        scaffold(self.paths, "Second")
        self.assertEqual(link.lstat().st_mtime_ns, before)

    def test_refusal_keeps_target_content(self) -> None:
        scaffold(self.paths, "Original")
        before = (self.target / "config" / "site.json").read_bytes()
        with self.assertRaises(FileExistsError):
            scaffold(self.paths, "Replacement")
        self.assertEqual((self.target / "config" / "site.json").read_bytes(), before)

    def test_existing_file_and_dangling_link_are_refused(self) -> None:
        self.target.write_text("keep")
        with self.assertRaises(FileExistsError):
            scaffold(self.paths, "No")
        self.assertEqual(self.target.read_text(), "keep")
        link = self.root / "dangling"
        link.symlink_to(self.root / "missing")
        with self.assertRaises(FileExistsError):
            scaffold(creation_paths(str(self.template), str(link), "x", str(self.modules)), "No")
        self.assertTrue(link.is_symlink())

    def test_generated_state_is_excluded_at_any_depth(self) -> None:
        for generated in (".runtime", "__pycache__", ".ruff_cache", ".pytest_cache",
                          ".mypy_cache", ".cache", ".vite", "node_modules", "dist", "build"):
            directory = self.template / "nested" / generated
            directory.mkdir(parents=True)
            (directory / "keep-out").write_text("generated")
        (self.template / "nested" / "compiled.pyc").write_bytes(b"compiled")
        scaffold(self.paths, "Clean")
        self.assertEqual(list((self.target / "nested").iterdir()), [])


    def test_root_payload_is_installed_without_overwriting_existing_files(self) -> None:
        (self.site_root / ".gitignore").write_text("keep-existing\n", encoding="utf-8")
        scaffold(self.paths, "Inventory")
        self.assertEqual((self.site_root / ".gitignore").read_text(), "keep-existing\n")
        inventory = (self.site_root / "logs" / "README.md").read_text()
        self.assertIn("srv.api.log", inventory)
        self.assertIn("srv.launcher.log", inventory)

    def test_shell_entry_uses_canonical_paths_and_cli_owns_one_failure(self) -> None:
        environment = get_raw_environment()
        environment["PY_TEMP_WORKSPACE"] = str(self.root / "evidence")
        command = [
            "bash", join_path(get_env("VISAGE_TEST_FOUNDATION"), "visage.sh"),
            "create-site", str(self.target), "--template", str(self.template),
            "--foundation-dir", "../shared/foundation", "--modules", str(self.modules),
            "--name", "Shell proof",
        ]
        created = run_command(command, env=environment, cwd=self.root, timeout_seconds=10)
        self.assertEqual(created.returncode, 0, created.stderr)
        before = (self.target / "config" / "site.json").read_bytes()
        refused = run_command(command, env=environment, cwd=self.root, timeout_seconds=10)
        self.assertEqual(refused.returncode, 1, refused.stderr)
        self.assertEqual((self.target / "config" / "site.json").read_bytes(), before)
        errors = [
            line
            for file in self.root.glob("evidence/create-site-*/logs/tool.createsite_*.log")
            for line in file.read_text().splitlines()
            if 'type="3"' in line
        ]
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("create-site failed:", errors[0])
        self.assertIn('component="main"', errors[0])
        print(f"Shell create-site: success={created.returncode}, refusal={refused.returncode}, error_records={len(errors)}")


if __name__ == "__main__":
    unittest.main()
