import { Script } from 'playcanvas';
import { attachGameRuntime } from './game/GameRuntime.mjs';

export class CricketGame extends Script {
    static scriptName = 'cricketGame';

    initialize() {
        this.runtime = attachGameRuntime(this.app);
    }
}
