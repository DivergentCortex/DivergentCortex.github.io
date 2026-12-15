# shprocess

Contract-only process family. No Bash process entry exists yet.

The folder records the intended shell responsibilities and links the shared
[process technical contract](../../../docs/architecture/process-contract.md).
There is no `index.sh`, function library or test entrypoint. Consumers must not
import or source a process implementation from this family until one is built
and accepted; shell code that needs process execution uses its language and
runtime directly or waits for the family implementation.

The shared contract states the intended behavior: explicit argv with no shell,
an explicit environment, bounded deadlines and output, fixed non-disclosing
failure messages, and no implicit retry. Implementation and parity work remain
Modules-owned tasks.
