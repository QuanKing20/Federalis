# Desktop presentation checks

[Freebuff #878](https://github.com/QuanKing20/Federalis/pull/878) introduced the campaign layout, Justice strip, People portraits and zoom rules. [#879](https://github.com/QuanKing20/Federalis/pull/879) reconciled the campaign layout with the polling and story updates. The current launcher verifies the stylesheet alongside the other desktop resources.

Run `node candidate-qa/ch160a-desktop-polish.cjs --strict-profile --no-shots` with Playwright available to check the committed package. Use a fresh output directory with `--out`. The suite visits 15 screens in five window and zoom configurations. For Chamber seats it compares the visible SVG focus stroke with the resting stroke on a temporary unfocused copy.

## Historical evidence

[Freebuff's original report and screenshots](https://github.com/QuanKing20/Federalis/tree/00db4c6be73b07b8e31c380c57f6896d50055e92/docs/ch160a-desktop-polish) and the [integration notes](https://github.com/QuanKing20/Federalis/blob/09e8c668368efca95d2d72275317e155070cffe3/docs/desktop-ch161-polish/README.md) describe the earlier packages. Use the current launcher inventory when checking a new build.
