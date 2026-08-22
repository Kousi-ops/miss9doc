from fastapi import FastAPI


def test_app_entrypoint_imports():
    import importlib

    module = importlib.import_module("app.main")
    assert isinstance(module.app, FastAPI)
