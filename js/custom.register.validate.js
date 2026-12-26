validate.validators.optionalFormat = function (value, options) {
    if (validate.isEmpty(value)) {
        return null;
    }

    var pattern = options.pattern instanceof RegExp ? options.pattern : new RegExp(options.pattern, options.flags);
    return pattern.test(value) ? null : options.message;
};

// Our own linear patterns, not validate.js's email and url validators: those have slow regular
// expressions (CVE-2020-26308, no fixed release) that can hang the tab. A length limit would not
// help, because the library runs every validator of a field (Curiosity-Corp/ignite-curiosity#38).
// scripts/check-form-validation.mjs holds these to the library's answers on ordinary values.
const emailFormat = {
    pattern: /^[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[a-z0-9]+(?:-+[a-z0-9]+)*\.)+[a-z0-9]+(?:-+[a-z0-9]+)*$/i,
    message: "is not a valid email"
};

const urlFormat = {
    pattern: /^https?:\/\/(?:[^\s\/?#@]+@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4])|[a-z0-9\u00a1-\uffff]+(?:-+[a-z0-9\u00a1-\uffff]+)*(?:\.[a-z0-9\u00a1-\uffff]+(?:-+[a-z0-9\u00a1-\uffff]+)*)*\.[a-z\u00a1-\uffff]{2,})(?::\d{2,5})?(?:[\/?#]\S*)?$/i,
    message: "is not a valid url"
};

//constraints which are applied on the form field
let constraints = {
    Prefix: {
        length: {
            minimum: 1,
            maximum: 15
        }
    },
    Display_Name: {
        presence: true,
        length: {
            minimum: 2,
            maximum: 50
        },
        format: {
            pattern: "^(?!admin$)(?!moderator$)(?!user$)(?!guest$)(?!anonymous$)(?!^[0-9 .'\-]+$)(?!^[A-Za-z]$)^[A-Za-z0-9 .'\-]{2,50}$",
            flags: "iu",
            message: "^Please enter a valid display name (2-50 characters: letters, numbers, spaces, . ' -)"
        }
    },
    First_Name: {
        presence: true,
        length: {
            minimum: 2,
            maximum: 50
        },
        format: {
            pattern: "^(?!admin$)(?!moderator$)(?!user$)(?!guest$)(?!anonymous$)(?!^[0-9 .'\-]+$)^[A-Za-z][A-Za-z .'\-]*$",
            flags: "iu",
            message: "^Please enter a valid first name (letters, spaces, . ' - only)"
        }
    },
    Last_Name: {
        presence: true,
        length: {
            minimum: 2,
            maximum: 50
        }
    },
    Email: {
        presence: true,
        format: emailFormat
    },
    Phone_Number: {
        presence: true,
        format: {
            pattern: "[0-9]+",
            message: "^can only contain digits"
        }
    },
    Birth_Date: {
        presence: true,
        format: {
            // This pattern checks for a date in mm/dd/yyyy format with basic validation for month and day ranges.
            pattern: "^(0[1-9]|1[0-2])/(0[1-9]|[12][0-9]|3[01])/(19|20)\\d{2}$",
            message: "^must be in mm/dd/yyyy format"
        }
    },
    Gender:{
        presence:true,
        inclusion:["Male", "Female", "Other"]
    },
    Driver_License: {
        presence: true,
        inclusion: ["Yes", "No"]
    },
    Backgound_Check: {
        presence: true,
        inclusion: ["Yes", "No"]
    },
    Drug_Test: {
        presence: true,
        inclusion: ["Yes", "No"]
    },
    GitHub_Username: {
        presence: {
            message: '^You must have a GitHub Username'
        },   
        format:{
            pattern:"^[a-zA-Z0-9-]+$",
            message:"^must be a valid GitHub username (only alphanumeric characters and hyphens allowed)"
        }
    },
    LinkedIn_Username:{
        presence:true,
        format:{
            pattern:"^[a-zA-Z0-9-]+$",
            message:"^must be a valid LinkedIn username (only alphanumeric characters and hyphens allowed)"
        }
    },
    MS_Learn_Username:{
        presence: {
            message: '^You must have a Microsoft Learn Profile'
        },   
         format:{
             pattern:"^[a-zA-Z0-9-]+$",
             message:"^must be a valid Microsoft Learn username"
         }
     },
     Resume:{
         format: urlFormat
     },
     SMILE_Space:{ // Assuming 'SMILE_Space' is the correct name attribute for the SMILE Space™ field.
         presence:true
     },
    //  Intro_Video:{
    //      url:true,
    //      presence: {
    //          message:"^must be a valid Flip Grid Intro Video"
    //      }
    //  },
     Prev_Salary:{  
        presence: {
            message: '^Salary must be present. If you do not have one, just put 0'
        },     
        numericality:{  
            onlyInteger:false, // Allow decimal for salary  
            greaterThanOrEqualTo:0 // Salary must be non-negative  
        }  
    },
    Education_Level:{
        // Current education level constraints already defined in initial constraints variable.
    },
    Time_Interest: {
        // Assuming 'Time_Interest' is the correct name attribute for Type of Curiosity checkboxes.
        presence: true,
        inclusion: {
            within: ["Intensive", "Flexible", "Part Time", "Full Time", "Live In"],
            message: "^You must select at least one desired time."
        }
    },
    // speedTestResult is intentionally NOT a blocking constraint: the speed
    // test is optional (non-blocking warning only, see handleFormSubmit).
    Currency:{  
            presence:true
    },
    USDT:{
        optionalFormat:{
            pattern:"^0x[a-fA-F0-9]{40}$",   
            message:"^must be a valid USDT address"   
        }
    },
    Binance_Pay_ID:{
        optionalFormat:{
            pattern:"^[0-9]{9}$",   
            message:"^must be a valid Binance Pay ID"   
        }
    },        
    Reference:{    
        presence:false // Optional field but if provided, ensure it's not empty.    
    },
    Invite_Code: {
        presence: {
            message: "^Invitation code is required - finish the free orientation at curiosityhive.org or ask an existing member for a code"
        },
    },
    
    Address: {
        presence: true,
        length: {
            minimum: 2,
            maximum: 100
        }
    },
    City: {
        presence: true,
        length: {
            minimum: 2,
            maximum: 100
        }
    },
    Location: {
        presence: true
    },
    Zip_Code: {
        presence: true
    },
    Education_Level:{
        presence: true
    },
    Program_Interest: {
        presence: {
            message: "^You must select at least one interest"
        }
    },
    Time_Interest: {
        presence: {
            message: '^Time Commitment is required'
        }
    },
    Message:{
        presence: true,
        length: {
            minimum: 10,
            maximum: 1500
        }
    },
    Correspondence_Accept:{
        presence: {
            message: "^You need to check the checkbox"
        },
        inclusion: {
            within: [true],
            message: "^You need to check the checkbox"
        }
    },
    Understand_Days:{
        presence: {
            message: "^You need to check the checkbox"
        },
        inclusion: {
            within: [true],
            message: "^You need to check the checkbox"
        }
    },
    Policy_Terms:{
        presence: {
            message: "^You need to check the checkbox"
        },
        inclusion: {
            within: [true],
            message: "^You need to check the checkbox"
        }
    }
};

var inputs = document.querySelectorAll("form#registerForm input.form-control, textarea, select.form-control");
inputs.forEach(input => {
    input.addEventListener("change", function (ev) {
        var errors = validate(form, constraints) || {};
        showErrorsForInput(this, errors[this.name])
    });
}
)


var form = document.querySelector("form#registerForm");
form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    handleFormSubmit(form);
});

//it handles the form submit
function handleFormSubmit(form, input) {
    var errors = validate(form, constraints);
    // then we update the form to reflect the results
    showErrors(form, errors || {});
    if (!errors) {
        // Speed test is optional and non-blocking: surface a gentle notice
        // when no result was recorded, but always allow submission.
        try {
            var speedInput = document.getElementById('speedTestResult');
            var statusDiv = document.getElementById('speedTestStatus');
            var speedVal = speedInput ? parseFloat(speedInput.value) : NaN;
            if ((!speedVal || speedVal <= 0) && statusDiv) {
                statusDiv.innerHTML = 'Note: no speed test recorded - you can still submit. Running the optional check above helps coaches advise on connectivity.';
                statusDiv.className = 'speed-test-note';
            }
            var legacyGate = document.getElementById('speed-test-error');
            if (legacyGate) {
                legacyGate.style.display = 'none';
                legacyGate.textContent = '';
            }
        } catch (warnErr) {
            console.log('optional speed-test notice skipped', warnErr);
        }
        showSuccess();
    } else {
        // console log the errors
        regLog('validation-errors', JSON.stringify(errors));
        formError();
        submitMSG(false, "Did you fill in the form properly?");
    }
}


function showErrors(form, errors) {
    // We loop through all the inputs and show the errors for that input
    form.querySelectorAll("input.form-control, select.form-control, textarea").forEach(function (input) {
        showErrorsForInput(input, errors && errors[input.name]);
    });
}

function showErrorsForInput(input, errors) {
    var formGroup = closestParent(input, "form-group")
    resetFormGroup(formGroup);
    console.log(input, errors)
    if (errors) {
        formGroup.classList.add("has-error");
        errors.forEach(function (error) {
            addError(formGroup, error);
        });
    } else {
        formGroup.classList.add("has-success");
    }
}

// Recusively finds the closest parent that has the specified class
function closestParent(child, className) {
    if (!child || child == document) {
        return null;
    }
    if (child.classList.contains(className)) {
        return child;
    } else {
        return closestParent(child.parentNode, className);
    }
}

// function to remove errors from the form
function resetFormGroup(formGroup) {
    formGroup.classList.remove("has-error");
    formGroup.classList.remove("has-success");
    formGroup.querySelectorAll(".custom-error").forEach(function (el) {
        el.remove();
    });
}

//logic to add error into the form
function addError(formGroup, error) {
    let errorMessage = document.createElement('small');
    errorMessage.style.position = 'absolute';
    errorMessage.style.color = '#ea205a';
    errorMessage.innerText = error;
    errorMessage.classList.add('custom-error');
    let isSelect = formGroup.querySelector('.tg-select');
    if (isSelect) {
        errorMessage.classList.add('select')
        isSelect.appendChild(errorMessage);
    } else {
        formGroup.appendChild(errorMessage);
    }
}

//function to reset the form
function resetForm() {
    document.querySelectorAll('div.form-group.has-success').forEach(formGroup => {
        formGroup.classList.remove('has-success');
    })
    document.querySelectorAll('#registerForm input.form-control, select.form-control, textarea').forEach(input => {
        input.value = '';
    })
}


// Registration submit configuration. Bump REGISTER_SCRIPT_VERSION whenever
// this file or register.html changes so cached copies are invalidated
// (script tags carry ?v=REGISTER_SCRIPT_VERSION for cache-busting).
// RECAPTCHA_ACTION is this site's own action name (Curiosity-Corp/ignite-curiosity#20;
// it replaced the inherited 'USIVA_OPT_Application'). It must exactly match
// formfunnel's app setting registrationExpectedAction (tao-ninja/formfunnel
// deploy/formfunnel.config.json); once that is set, formfunnel answers a token
// minted for any other action with 400 token_invalid. The page prefetch in
// register.html uses the same string. Charset is constrained by Google:
// A-Za-z/_ ONLY (no spaces - a spaced action makes grecaptcha.execute throw
// 'Invalid action name' and yield no token at all, verified live 2026-09-29).
// SITE KEY (2026-09-29): classic v3 key 6LcHIYcU... - formfunnel verifies via
// classic v3 siteverify while its Enterprise assessment path is disabled, and
// the Enterprise site key has no classic secret. Minting with the Enterprise
// key produced siteverify invalid-input-response for every token (proven by
// live synthetic submit 2026-09-29: HTTP 400 error-codes
// ["invalid-input-response"]). If formfunnel ever re-enables Enterprise
// assessment, this key must be revisited together with the server config;
// until then the classic key is the only one whose tokens can verify.
var RECAPTCHA_ACTION = 'IgniteCuriosity_Registration';
var REGISTER_SCRIPT_VERSION = '20261226a';

// Structured submit-path log. Stages: validation-passed, stale-page,
// recaptcha-unavailable, token-ready, missing-token, posting, post-success,
// post-error, invalid-token, network. Never logs the token itself.
function regLog(stage, detail) {
    try {
        console.log('[registerSubmit v' + REGISTER_SCRIPT_VERSION + '] ' + stage + (detail ? ' :: ' + detail : ''));
    } catch (logErr) { /* logging must never break submission */ }
}

// Distinct submit errors: kind is one of stale-page, missing-token,
// invalid-token, network, server-error, unexpected-status. Each kind gets its
// own popup title and inline message so users (and ops) can tell a local
// verification problem from a server token rejection from a connectivity
// failure instead of seeing a single generic popup.
function showSubmitError(kind, msg, title) {
    regLog(kind, msg);
    submitMSG(false, msg);
    try {
        if (typeof Swal !== 'undefined' && Swal && Swal.fire) {
            Swal.fire({
                title: title,
                html: msg,
                type: 'error',
                confirmButtonText: 'OK'
            });
            return;
        }
    } catch (alertErr) {
        console.log('alert fallback failed', alertErr);
    }
    try {
        if (typeof swal !== 'undefined' && swal && swal.fire) {
            swal.fire({
                title: title,
                type: 'error',
                confirmButtonText: 'Ok'
            });
        }
    } catch (legacyErr) {
        console.log('legacy alert failed', legacyErr);
    }
}

function showAlertSuccess() {
    var html = 'Thank you! Your registration was <strong>received</strong> and is now ' +
        '<strong>pending coach approval</strong>. This is <strong>not</strong> an instant account.<br><br>' +
        'A coach will review your application. Watch your email (and Spam!) for login details.<br>' +
        'Then, login to the Welcome Group.';
    try {
        if (typeof Swal !== 'undefined' && Swal && Swal.fire) {
            Swal.fire({
                title: 'Registration received - pending coach approval',
                type: 'success',
                html: html,
                showCloseButton: true,
                focusConfirm: false,
                confirmButtonText: '<a style="color: white" href="start.html"><i class="fa fa-address-card"></i> OK</a>'
            });
            return;
        }
    } catch (alertErr) {
        console.log('success alert failed', alertErr);
    }
    try {
        if (typeof Swal === 'function') {
            Swal({
                title: '<strong>Registration received - pending coach approval</strong>',
                type: 'success',
                html: html,
                showCloseButton: true,
                focusConfirm: false,
                confirmButtonText: '<a style="color: white" href="start.html"><i class="fa fa-address-card"></i> OK</a>'
            });
        }
    } catch (legacyErr) {
        console.log('legacy alert failed', legacyErr);
    }
}

// this function handles success if form is valid
function showSuccess() {
    submitMSG(true, 'Submitting... please wait.');
    regLog('validation-passed', 'field validation OK, starting bot verification');
    var tokenInput = document.querySelector('input[name=token]');
    var recaptchaInput = document.getElementById('recaptchaResponse');
    var submitBtn = document.querySelector('form#registerForm button[type=submit]');

    if (!tokenInput || !recaptchaInput) {
        // Stale-cached page: the expected hidden fields are absent from the
        // DOM, so a submit could never carry a token. Force a reload.
        showSubmitError(
            'stale-page',
            'This registration page is out of date (missing security fields). Please hard-reload (Ctrl+Shift+R), fill the form once more, and submit.',
            'Page out of date - please reload'
        );
        return;
    }

    function doSubmit(token) {
        if (!token || !token.length) {
            // MISSING-TOKEN (client): verification ran but produced no token.
            showSubmitError(
                'missing-token',
                'Verification did not produce a security token (missing-token). Please disable any ad blocker, reload the page, and retry. If it persists, try another browser.',
                'Verification missing - reload required'
            );
            return;
        }
        // Always populate BOTH hidden fields before serializing the form.
        tokenInput.value = token;
        recaptchaInput.value = token;
        regLog('token-ready', 'token length=' + token.length + '; token + recaptcha_response populated');
        if (submitBtn) { submitBtn.disabled = true; }
        let a = $('form#registerForm');
        regLog('posting', a.attr('method') + ' ' + a.attr('action'));
        $.ajax({
            type: a.attr('method'),
            url: a.attr('action'),
            data: a.serialize(),
            timeout: 30000,
            success: function (data, textStatus, xhr) {
                regLog('post-success', 'status=' + xhr.status);
                if (submitBtn) { submitBtn.disabled = false; }
                if (xhr.status === 200) {
                    showAlertSuccess();
                    submitMSG(true, 'Registration received - pending coach approval. Watch your email (and Spam) for next steps.')
                    resetForm();
                } else {
                    showSubmitError(
                        'unexpected-status',
                        'Server returned an unexpected response (HTTP ' + xhr.status + '). Please retry; if it persists, contact a coach.',
                        'Unexpected server response'
                    );
                }
            },
            error: function (xhr, textStatus) {
                var status = xhr ? xhr.status : 'unknown';
                if (submitBtn) { submitBtn.disabled = false; }
                if (status === 400) {
                    var body = '';
                    var code = '';
                    try { body = (xhr.responseText || '').slice(0, 200); } catch (bodyErr) {}
                    try { code = (JSON.parse(xhr.responseText || '{}') || {}).code || ''; } catch (parseErr) {}
                    if (code === 'not_human') {
                        // NOT-HUMAN (server): the token was valid, but Google scored
                        // this browser as likely automated. Reloading does not help;
                        // say what does, and give a way through.
                        showSubmitError(
                            'not-human',
                            'Our security check could not confirm this browser (not-human). Turn off any VPN, ad blocker or privacy extension, or try another browser or your phone, then submit again. If it still fails, write to us through the Contact page and we will help you register.',
                            'Security check did not pass'
                        );
                        regLog('not-human', '400 body=' + body);
                    } else {
                        // INVALID-TOKEN (server): formfunnel rejected the token.
                        showSubmitError(
                            'invalid-token',
                            'Security check was rejected (invalid-token). Your verification expired or was issued for an old page version. Please reload the page and submit once more.',
                            'Security check expired - reload and retry'
                        );
                        regLog('invalid-token', '400 body=' + body);
                    }
                } else if (status === 0 || textStatus === 'timeout') {
                    // NETWORK: no response reached us at all.
                    showSubmitError(
                        'network',
                        'Network error - could not reach the registration service. Check your connection and retry.',
                        'Network error - retry'
                    );
                } else {
                    showSubmitError(
                        'server-error',
                        'Registration service error (HTTP ' + status + '). Please wait a minute and retry; if it persists, contact a coach.',
                        'Service error - retry shortly'
                    );
                }
            },
        })
    }

    try {
        if (typeof grecaptcha === 'undefined' || !grecaptcha || !grecaptcha.execute || !grecaptcha.ready) {
            showSubmitError(
                'missing-token',
                'Verification failed to load - ad blocker or network issue (missing-token). Please disable your ad blocker, reload the page, and retry.',
                'Verification missing - reload required'
            );
            return;
        }
        grecaptcha.ready(function () {
            try {
                regLog('recaptcha-ready', 'executing action=' + RECAPTCHA_ACTION);
                // Pass the action explicitly: it must match the action
                // verified server-side or the token is rejected as invalid.
                grecaptcha.execute("6LcHIYcUAAAAAPnqH0iBwnDeFma0mWAMJKJHAoEO", {action: RECAPTCHA_ACTION}).then(function (token) {
                    doSubmit(token);
                }, function (execErr) {
                    showSubmitError(
                        'missing-token',
                        'Verification failed to run (missing-token). Please disable any ad blocker, reload the page, and retry.',
                        'Verification missing - reload required'
                    );
                    regLog('missing-token', 'grecaptcha execute failed: ' + execErr);
                });
            } catch (execSyncErr) {
                showSubmitError(
                    'missing-token',
                    'Verification threw an error (missing-token). Please disable any ad blocker, reload the page, and retry.',
                    'Verification missing - reload required'
                );
                regLog('missing-token', 'grecaptcha execute threw: ' + execSyncErr);
            }
        });
    } catch (readyErr) {
        showSubmitError(
            'missing-token',
            'Verification failed to start (missing-token). Please disable any ad blocker, reload the page, and retry.',
            'Verification missing - reload required'
        );
        regLog('missing-token', 'grecaptcha ready failed: ' + readyErr);
    }
}

function formError() {
    $("#registerForm").removeClass().addClass('shake animated').one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend animationend', function () {
        $(this).removeClass();
    });
}

function submitMSG(valid, msg) {
    if (valid) {
        var msgClasses = "h3 text-center tada animated text-success";
    } else {
        var msgClasses = "h3 text-center text-danger";
    }
    $("#success").removeClass().addClass(msgClasses).text(msg);
}
