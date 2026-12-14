# Phase 2 explained · verification

Before building a new homepage we checked what the two accounts already share. The local project has an illustrative cricket studio. Its code lets a customer choose a stand and row, compare seats and request suggestions. The proof we have today is narrower: two tests of the cricket calculations passed, and TypeScript accepted both projects.

**Why can a passing project still fail to open?** TypeScript checked the shapes of the values flowing through the code. The production builder then tried to assemble a page and could not find the stylesheet its layout imports. That explains why we have evidence about the calculations but no screenshot or browser result for the finished page. The repair is the first item for Phase 2.1.

**What will people see?** Electric Ocean will introduce the match and its location. Cinematic Dark will frame the seated view. If a supporter pins a seat and switches to the 2D list, the same seat should remain pinned. A future test will try exactly that on a keyboard with graphics disabled.

**Interview question: why keep fake offers behind an adapter?** The adapter gives the page a predictable way to request a price and its source. Later a provider can supply those fields through the backend. An expired offer should still look expired on the same screen.

**Next decision.** Review the [technical report](../docs/roadmap/PHASE_02_VERIFICATION.md) and decide whether to authorize the foundation repair. The Wankhede prototype source is still local and untracked. The roadmap preserves all three cricket venues, the other six domains and later real-user validation.
