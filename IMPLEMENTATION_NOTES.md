# Implementation Notes

## 1. What I changed
<!-- Grouped by task: bugs fixed and features implemented (component + template). -->

**Task 1 :**
- `diff.util.ts:` in this file a line was `"changed"` only when its unit price was changed, so quantity change showed as `"unchanged"`. The solution now look for changes in `"unitPrice"`, `"quantity"` and `"description"`.
- cr-detail.component.ts: `"canApprove"` only checked the CR status. It now checks the approve  policy (`"canApprovePolicy"`), so that users with read-only permission can't approve.

**Task 2 (cr-list.component) :**
- Implemented the status filter in `visibleRows` (`"ALL"` will return every row) else the rows will be filtered based on the `"status"` that the user choose.


**Task 3 (cr-detail.component) :**
- Timeline: `timeline` returns a sorted *copy* of `audit`, oldest first, so the API data is never mutated.

- Permission: `canApprove` / `canReject` need *both* status `PENDING_APPROVAL` *and* an approve policy to be enabled for the user. 

- Actions: `approve()` and `reject()` can call the API, replace the view state with the updated CR on sucess, and show an `actionError` on failure without changing the CR. 

- Reject validation: `rejectControl` uses `Validators.required` plus `Validators.pattern(/\S/)`, so an empty or whitespace-only reason keeps Reject disabled.

- Duplicate-action guard: `submitting` is set *before* the `await`, and each action returns early if `submitting` is already true. 

**Task 4 :**
- A read-only user sees all the data, a " read only access" message, a disabled Approve button and no reject form.

- States have visible message to show the user. 

**Task 5 :**

- Added multiple tests to spec files to check different use cases.


**For Demo :**
- Added "Fail next call" checkbox to the app header( it sets `CrApiService.failNext`) so the error state can be shown in the video. 

## 2. Component & state model
<!-- The screens, the view-state each component exposes, and how data flows from the mock API into the
template. -->

- **Task 0 answer :** The first screen is cr-list-component and the second is cr-detail.component both are used in the app.component screen. The data comes from the fixtures files where there is info of "registered" users and CR. This data is related to a company CR where different user types have different permissions/ accessibility for the features in the website. Based on the status ('idle' | 'loading' | 'loaded' | 'empty' | 'error'). The view of the screens will change for the user. Some screens need to be fixed ( status wise and permission wise ).  

## 3. Invariants I keep
<!-- Which properties the UI guarantees, and where in the component/template each is enforced. -->

| Invariant | How / where |
|---|---|

## 4. Testing strategy
<!-- What you tested (component/DOM vs pure) and why; what you deliberately skipped given the budget. -->

-

## 5. Assumptions
<!-- Where the requirements left room for interpretation, the calls you made and why. -->

-

## 6. Where I used AI
-

## 7. What I'd improve with more time
-
