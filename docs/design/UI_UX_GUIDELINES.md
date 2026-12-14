# From venue discovery to eye level
| Page / preliminary wireframe, top to bottom | Interaction |
|---|---|
| Discover: location/date → domain tabs → event list | Show city, local time and demo badge before opening venue. Preserve search on back. |
| Session: venue title → showtime → overview/poster → explore | Label geometry accuracy near the preview and load the list first. |
| Explore: section picker → immersive canvas with persistent exit → seat list → comparison tray | Desktop places list beside scene; phone uses a collapsible sheet with a labelled handle. Keep selected row visible. |
| Compare: A/B headings → matched views → angle, access, price and evidence → choose | Stack cards on narrow screens. Offer explicit unknown values and accessible table. |
| Handoff: chosen unit → provider name and destination scope → continue | Expired mapping shows unavailable and allows returning to other seats. |

Use composed views of actual authored surroundings, restrained chrome and eye-height lighting to make scale credible. Keep essential controls in the DOM. Provide logical tab order, visible focus, screen-reader announcements, textual obstruction reports, drag alternatives and target sizes consistent with WCAG 2.2 AA. Skeletons reserve dimensions. Show staged load status, a retry control after failure and a usable list while offline where cached data permits. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Wankhede exploration wireframe

```text
Desktop
[Match · local time]  [Venue · layout evidence]        [Back to matches]
[Stand overview / seated view]     [Stand selector | Row | Seat list]
[Turn left | Reset | Turn right]   [Selected seat facts | Pin for comparison]
[A · matched view and source]      [B · matched view and source]
[Pitch visibility | obstruction | shade | access | price and observation]
[Provider name · event or seat scope]                  [Continue]

Phone / keyboard reading order
[Match and evidence] → [Stand / row / accessible list] → [Selected seat]
[Open seated view / exit to list] → [Pin A or B] → [Stacked comparison]
[Provider and scope / unavailable] → [Return to selected row]
```

A rail can reduce visible field area even when both seats have a clear view of the wicket. Place the obstruction explanation alongside the visible percentage. Keep illustrative evidence labels attached to each seat as the comparison stacks on a phone.
