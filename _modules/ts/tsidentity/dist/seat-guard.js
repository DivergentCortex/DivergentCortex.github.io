/**
 * The refusal of a launch whose seat already has a pending or live generation.
 *
 * Counterpart of the SeatAlreadyLive class of py/pyidentity/seat_guard.py. The allocator that raises
 * it runs in the host's reservation transaction (pyidentity), not in a server process; a TypeScript
 * service names the class so a refusal it receives from the control command is classified and worded
 * the way refusalReport and refusalWords describe it.
 */
export class SeatAlreadyLive extends Error {
    constructor(message) {
        super(message);
        this.name = new.target.name;
    }
}
