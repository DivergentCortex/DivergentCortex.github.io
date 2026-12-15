"""Start the standalone pymcp stdio example."""
from pypaths import add_module_path

add_module_path()
from pymcp.examples.server import main

if __name__ == "__main__":
    main()
