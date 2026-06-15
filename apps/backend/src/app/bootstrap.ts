import { LifecycleHook, LifecycleHookUnit } from '@gulux/gulux';

@LifecycleHookUnit()
export default class ApplicationBootstrap {
  @LifecycleHook('didReady')
  public async didReady() {
    // Reserved for startup checks.
  }
}
