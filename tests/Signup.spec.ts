import { test } from "@playwright/test";
import { Signuppage } from "../Paje Objects/Signuppage";

// OTP: ask the developers for a fixed OTP that works in UAT (e.g. "123456").
// While this is empty, the tests that need an OTP are skipped.
const TEST_OTP = "111111";

// A new mobile number / email for each run, so "already registered" doesn't block the valid sign-up test
const uniqueMobile = () => "98" + Date.now().toString().slice(-8);
const uniqueEmail = () => `qa.signup.${Date.now()}@example.com`;

test.describe("Sign-Up", () => {
  let SignupPage: Signuppage;

  test.beforeEach(async ({ page }) => {
    SignupPage = new Signuppage(page);
    await SignupPage.goto();
  });

  // ---------- Page ----------

  test("Sign-up page opens from the Sign up link", async () => {
    await SignupPage.clickSignuplink();
    await SignupPage.verifySignupPage();
  });

  // ---------- Step 1: request OTP ----------

  test("Valid mobile number sends OTP", async () => {
    await SignupPage.requestOTPWithMobile(uniqueMobile());
    await SignupPage.verifyOTPRequested();
  });

  test("Valid email sends OTP", async () => {
    await SignupPage.requestOTPWithEmail(uniqueEmail());
    await SignupPage.verifyOTPRequested();
  });

  test("Empty mobile number does not send OTP", async () => {
    await SignupPage.requestOTPWithMobile("");
    await SignupPage.verifyOTPNotRequested();
  });

  test("Incomplete mobile number does not send OTP", async () => {
    await SignupPage.requestOTPWithMobile("98765");
    await SignupPage.verifyOTPNotRequested();
  });

  test("Mobile number longer than 10 digits does not send OTP", async () => {
    await SignupPage.requestOTPWithMobile("98765765761234");
    await SignupPage.verifyOTPNotRequested();
  });

  test("Empty email does not send OTP", async () => {
    await SignupPage.requestOTPWithEmail("");
    await SignupPage.verifyOTPNotRequested();
  });

  test("Invalid email format does not send OTP", async () => {
    await SignupPage.requestOTPWithEmail("shilpakar@");
    await SignupPage.verifyOTPNotRequested();
  });

  test("Already registered mobile number does not send OTP", async () => {
    await SignupPage.requestOTPWithMobile("9861616161");
    await SignupPage.verifyOTPNotRequested();
  });

  // ---------- Step 2: OTP and sign-up form (need a fixed test OTP) ----------

  test.describe("After OTP", () => {

    test.beforeEach(async () => {
      await SignupPage.requestOTPWithMobile(uniqueMobile());
      await SignupPage.verifyOTP(TEST_OTP);
      await SignupPage.verifySignupForm();
    });

    test("Valid sign-up creates an account", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        uniqueEmail(),
        "Nepal@123",
        "Nepal@123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifySignupSuccess();
    });

    test("Empty first name shows a validation error", async () => {
      await SignupPage.fillSignupform(
        "",
        "",
        "Shilpakar",
        uniqueEmail(),
        "Nepal@123",
        "Nepal@123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Empty last name shows a validation error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "",
        uniqueEmail(),
        "Nepal@123",
        "Nepal@123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Empty email shows a validation error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        "",
        "Nepal@123",
        "Nepal@123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Invalid email format shows a validation error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        "praphulla@",
        "Nepal@123",
        "Nepal@123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Empty password shows a validation error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        uniqueEmail(),
        "",
        "",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Password and confirm password not matching shows an error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        uniqueEmail(),
        "Nepal@123",
        "Nepal@456",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Weak password shows an error", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        uniqueEmail(),
        "123",
        "123",
        true,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });

    test("Terms and conditions not accepted does not sign up", async () => {
      await SignupPage.fillSignupform(
        "Praphulla",
        "",
        "Shilpakar",
        uniqueEmail(),
        "Nepal@123",
        "Nepal@123",
        false,
      );
      await SignupPage.clickSubmit();
      await SignupPage.verifyStillOnSignupForm();
    });
  });

  test("Wrong OTP is rejected", async () => {
    await SignupPage.requestOTPWithMobile(uniqueMobile());
    await SignupPage.verifyOTPRequested();
    await SignupPage.verifyOTP("000000");
    await SignupPage.verifyOTPRequested(); // still on the OTP step
  });
});
