"""The local settings file is laid over the published site.json, areas merged by id."""

from site_settings import _overlay_local

PUBLISHED = {
    "api": {"service_name": "web"},
    "areas": [
        {"id": "palimpsest", "route_namespace": "/palimpsest"},
        {"id": "awlwrite", "route_namespace": "/awlwrite"},
    ],
}


def test_absent_local_file_leaves_published_settings_unchanged():
    assert _overlay_local(PUBLISHED, {}) == PUBLISHED


def test_objects_merge_by_key_and_areas_merge_by_id():
    local = {
        "api": {"host": "127.0.0.1", "port": 8710},
        "frontend": {"host": "127.0.0.1", "port": 80},
        "areas": [{"id": "palimpsest", "backend_url": "http://127.0.0.1:1"}, {"id": "unlisted", "backend_url": "x"}],
    }
    merged = _overlay_local(PUBLISHED, local)
    assert merged["api"] == {"service_name": "web", "host": "127.0.0.1", "port": 8710}
    assert merged["frontend"] == {"host": "127.0.0.1", "port": 80}
    assert merged["areas"] == [
        {"id": "palimpsest", "route_namespace": "/palimpsest", "backend_url": "http://127.0.0.1:1"},
        {"id": "awlwrite", "route_namespace": "/awlwrite"},
    ]


def test_inputs_are_not_mutated():
    local = {"api": {"port": 1}}
    _overlay_local(PUBLISHED, local)
    assert PUBLISHED["api"] == {"service_name": "web"}
