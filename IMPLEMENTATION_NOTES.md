# Implementation Notes

## 1. What I changed
<!-- Grouped by task: bugs fixed and features implemented (component + template). -->

-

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
