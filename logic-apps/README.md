# Logic Apps

`focuspass-registration.definition.json` is a snapshot of the live workflow
`FocusPass/FocusPass-Registration`. Nothing deploys it: changing this file changes nothing live.
The deployed, drift-checked copy is in FocusApiary/infrastructure
`logicapps/estate/workflows/FocusPass/`. Its CI applies only the actions named in `managedActions`
and `removedActions` there, so make a live change in that repo first and mirror it here. Secrets
are redacted here too.

The workflow posts no text to a Teams chat (CEO order of 2026-12-23, #29). The Curiosity Coaches
chat gets one approval card per sign-up, updated in place after the answer. A repeat registration
writes its own CRM lead record like any other, so the fact stays there. Nothing announces a new person:
the "New Dreamer" card, which put a name, introduction and skills in a group chat, is gone too (#29).

A person is recognised by the registered mail address, never by name (#32). Exactly one account with
that mail and the same name is a returning person. A namesake gets an own account and username. An
unclear match ends the run as Failed (`AccountMatchUnclear`, `UsernameHolderUnknown`) before any
account, group or mail is touched. Directly before either stop, one row goes to the Azure table
`registrationstops`, from which Nuuz tells the coach who approved with one card (#33). The row holds
nothing about the registrant, and the run stops the same way when the row fails. The tests are in FocusApiary/infrastructure
`logicapps/estate/tests/test_focuspass_accounts.py` and `test_focuspass_stop_notice.py`.

Its SMS send is still the Twilio connector action `Send_Text_Message_(SMS)`; production sends
through SignalWire from FocusApiary/infrastructure (`logicapps/estate`), where Twilio was retired.

## SMS brand signature (CEO mandate 2026-11-03)

No SMS/MMS leaves our systems without the brand name "Focus Hive". The send's message text is
wrapped in a guard, a Logic Apps expression that returns the text unchanged when the brand is
present and otherwise appends `\n- Focus Hive`. The rule, its 20 test vectors and the STOP/HELP
policy are in FocusApiary/infrastructure `docs/sms-policy.md`; the brand is the single setting
`SMS_BRAND_NAME` (default "Focus Hive"), declared as a workflow parameter in the definition and read by the signature expression. The send action's `description` carries the `sms-brand-guard: sender` marker the launch-sequence `sms-brand-gate` job requires; `.sms-brand-allowlist.json` lists the vendored generator, which mentions the endpoint but sends nothing.

`sms-guard/` is a vendored copy of the generator, the reference module, the vectors and the
expression evaluator. Do not edit the guard by hand:

    python3 logic-apps/sms-guard/signalwire_sms.py guard-file logic-apps/focuspass-registration.definition.json
    python3 logic-apps/sms-guard/signalwire_sms.py check logic-apps/focuspass-registration.definition.json
    (cd logic-apps/sms-guard/tests && python3 -m unittest -v)

`.gitlab-ci.yml` runs the check and the tests on every merge request. The canonical rule lives in
FocusApiary/infrastructure; change it there and re-copy the four files.
