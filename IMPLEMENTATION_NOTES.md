# Implementation Notes

## 1. What I changed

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

 **Task 0 answer :** 
 - The first screen is cr-list-component and the second is cr-detail.component both are used in the app.component screen. The data comes from the fixtures files where there is info of "registered" users and CR. This data is related to a company CR where different user types have different permissions/ accessibility for the features in the website. Based on the status ('idle' | 'loading' | 'loaded' | 'empty' | 'error'). The view of the screens will change for the user. Some screens need to be fixed ( status wise and permission wise ).  

- Data flow: component -> `CrApiService` -> `state` -> template. Also the current user comes from `SessionService`.
## 3. Invariants I keep

| Invariant | How / where |
|---|---|
|Approve/Reject are only possible on a `PENDING_APPROVAL` CR *and* for a user with an approve policy|`canApprove`/ `canReject` getters -> [disabled] and `*ngIf` in the template, *and* re-checked at the start of `approve()`/`reject()`|
|A read-only user never gets an enabled action| `canApprovePolicy` is false -> Approve disabled, reject form not rendered, read-only message shown|
|Reject is blocked until the reason has real text| `rejectControl` validators -> [disabled] on the button, and `reject()` returns early if the control is invalid|
|At most one action request at a time| When an action starts, it's marked as "busy". While it's busy, the buttons are greyed out and any extra click is ignored.|
|A failed action never changes the CR shown| `state` is only replaced on success. On faliure only `actionError` is set and submitting is reset.|
|No blank screens| every `ViewState` status has its own template block|
|Timeline is oldest first|`timeline` getter sorts a copy by `at`|

## 4. Testing strategy
<!-- What you tested (component/DOM vs pure) and why; what you deliberately skipped given the budget. -->

I tested **rendered behavior** with TestBed and DOM queries ( buttons disabled or not, message shown, row order), also pure unit tests for `computeDiff`. Failures are triggered with the mock's failNext switch, not with real delays.

#### What the tests cover

**List**
- The filter shows the right items, and `ALL` shows everything.
- If loading fails, an error appears, and Retry loads the list again.

**Diff**
- A line where only the price changed is marked as changed.
- An identical line is marked as unchanged.

**Timeline**
- Events appear in the correct order.


**Permissions**
- An approver can act on a pending CR.
- Nobody can act on a CR that isn't pending (status gate).
- A viewer can't act (policy gate).

**Approve**
- Success: the CR is approved.
- Failure: an error shows, the CR stays pending, and the button works again.
- A double click sends only one request.

**Reject**
- An empty reason is blocked.
- A reason with only spaces is blocked.
- A real reason is allowed.

## 5. Assumptions

- **A description change counts as change** A different description on the same SKU is real change to the agreement. (The diff table only shows quantity x price, so a description-only change shows "changed" with the same Before/After. Showing the description is on my improvement list)
- **Reject uses the approve policy**. The policy convention has no separate reject action, and the approver is the one who decides.
- **Approve stays visible but disabled for a viewer**, with a message explaining why, instead of disappearing.
- **"Not found" + Retry:** a user from another org who opens CR-1 gets a "Not found" error with Retry. Retrying can'r succeed, but I kept one error pattern for simplicity. 

## 6. Where I used AI
- I  know React but I'm new to Angular so, I used it to explain concepts (standalone components, reactive forms, change detection, TestBed) and to understand better the file structures. 
- I used it to help me write tests(new to me but easy to understand because I know DOM). I typed the code myself.

## 7. What I'd improve with more time
- Refresh the list after an action, so its status matches the detail ( for example, an output event from the detail that tells the list to reload).
- Show a "Submitting..." state on during slow calls, and show the description in the table.
- Make the "Not found" with no Retry.
