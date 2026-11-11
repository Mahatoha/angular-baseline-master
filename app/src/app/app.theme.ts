import AppHostTheme from "@angular-baseline-master/theme";
import { definePreset, palette } from "@openng/optimus-ui-themes";

export default definePreset(AppHostTheme, {
    semantic: {
        primary: palette("{blue}"),
    },
    components: {},
});
