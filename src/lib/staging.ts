import { ENVIRONMENT } from '$app/env/public';

/** staging.opencover.jp で動いているか。本番と開発サーバーでは false。 */
export const isStaging = ENVIRONMENT === 'staging';
