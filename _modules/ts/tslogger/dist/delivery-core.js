export function createDelivery(platform) {
    let configuration = {};
    function configureLogging(value) {
        configuration = {
            ...value,
            stderrLevels: [...(value.stderrLevels ?? [])],
            sinks: [...new Set(value.sinks ?? [])],
        };
    }
    function reportLogFailure(stage) {
        try {
            platform.writeError(`[tslogger] ${stage} failed`);
        }
        catch {
            // The error channel is the last diagnostic path; logging never changes host outcomes.
        }
    }
    function configuredContext() {
        try {
            return configuration.context?.();
        }
        catch {
            reportLogFailure("context provider");
            return undefined;
        }
    }
    function configuredTarget(name) {
        try {
            return configuration.target?.(name);
        }
        catch {
            reportLogFailure("target provider");
            return undefined;
        }
    }
    function deliverRecord(record) {
        if (configuration.stderrLevels?.includes(record.level)) {
            try {
                platform.writeError(`[${record.component}] ${record.level.toUpperCase()}: ${record.message}`);
            }
            catch {
                reportLogFailure("stderr mirror");
            }
        }
        // A sink may itself log, including after an await. Keep that diagnostic out of the same
        // relay instead of feeding it back in.
        if (platform.inSinkScope())
            return;
        const sinks = configuration.sinks ?? [];
        platform.runInSinkScope(() => {
            // A failure names the sink by its registration position in the configured list and never
            // carries the record or the error text, which may hold sensitive detail.
            sinks.forEach((sink, index) => {
                const stage = `sink[${index}]`;
                try {
                    void Promise.resolve(sink(record)).catch(() => reportLogFailure(stage));
                }
                catch {
                    reportLogFailure(stage);
                }
            });
        });
    }
    return { configureLogging, reportLogFailure, configuredContext, configuredTarget, deliverRecord };
}
