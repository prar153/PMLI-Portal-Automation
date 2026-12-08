import { expect, Locator, Page } from "@playwright/test";

export class Signuppage {
  readonly page: Page;

  // ---------- step 1: contact + OTP ----------
  readonly signuppagelink: Locator;
  readonly mobilenofield: Locator;
  readonly emaillink: Locator;
  readonly emailfield: Locator;
  readonly sendOTPbtn: Locator;
  readonly otpfield: Locator;
  readonly verifyOTPbtn: Locator;

  // ---------- step 2: sign-up form ----------
  readonly firstnamesignup: Locator;
  readonly middlenamesignup: Locator;
  readonly lastnamesignup: Locator;
  readonly emailsignup: Locator;
  readonly passwordsignup: Locator;
  readonly confirmpasswordsignup: Locator;
  readonly checkboxsignup: Locator;
  readonly submitsignup: Locator;

  // ---------- messages ----------
  readonly validationmsg: Locator;
  readonly successmsg: Locator;

  constructor(page: Page) {
    this.page = page;

    this.signuppagelink = page.getByRole("link", { name: "Sign up" });
    this.mobilenofield = page.getByRole("spinbutton", {
      name: "Mobile Number",
    });

    // "Email" tab: exact + first, so it doesn't also match the email field's label
    this.emaillink = page.getByText("Email", { exact: true }).first();
    this.emailfield = page.getByRole("textbox", { name: "Email" });

    // The Send OTP BUTTON (your old code used a div here and the button for the OTP field)
    this.sendOTPbtn = page.getByRole("button", { name: "Send OTP" });

    // CHECK with codegen: the input where the OTP is typed, and the button that verifies it
    this.otpfield = page
      .getByRole("textbox", { name: /otp|verification code/i })
      .first();
    this.verifyOTPbtn = page.getByRole("button", { name: /verify/i });

    this.firstnamesignup = page.getByRole("textbox", { name: "First name" });
    this.middlenamesignup = page.getByRole("textbox", { name: "Middle name" });
    this.lastnamesignup = page.getByRole("textbox", { name: "Last name" });
    this.emailsignup = page.getByRole("textbox", {
      name: "example@example.com",
    });
    this.passwordsignup = page.getByRole("textbox", {
      name: "password",
      exact: true,
    });
    this.confirmpasswordsignup = page.getByRole("textbox", {
      name: "Password confirmation",
    });
    this.checkboxsignup = page.getByRole("checkbox", {
      name: "I Accept the Terms and",
    });

    // CHECK with codegen: the final submit button's text ("Sign up", "Submit", "Register"…)
    // div.nth(3) in your old code points at a layout div, not the button
    this.submitsignup = page
      .getByRole("button", { name: /sign up|submit|register/i })
      .last();

    // Metronic field errors; CHECK with Inspect if your portal uses another class
    this.validationmsg = page
      .locator(".fv-plugins-message-container, .invalid-feedback")
      .first();

    // CHECK: the text shown after a successful sign-up
    this.successmsg = page.getByText(/success/i).first();
  }

  async goto() {
    await this.page.goto("http://192.168.50.11:8007/auth");
  }

  // ---------- small actions ----------

  async clickSignuplink() {
    await this.signuppagelink.click();
  }

  async enterMobilenumber(mobileNo: string) {
    await this.mobilenofield.fill(mobileNo);
  }

  async selectEmailTab() {
    await this.emaillink.click();
  }

  async enterEmail(email: string) {
    await this.emailfield.fill(email);
  }

  async clicksendOTP() {
    await this.clickIfEnabled(this.sendOTPbtn);
  }

  async enterOTP(otp: string) {
    await this.otpfield.fill(otp);
  }

  async clickVerifyOTP() {
    await this.clickIfEnabled(this.verifyOTPbtn);
  }

  async clickSubmit() {
    await this.clickIfEnabled(this.submitsignup);
  }

  // Clicks only when the button is enabled, so a disabled button doesn't make the test wait 30 seconds
  async clickIfEnabled(button: Locator) {
    if (await button.isEnabled()) {
      await button.click();
    }
  }

  // ---------- full flows ----------

  async requestOTPWithMobile(mobileNo: string) {
    await this.clickSignuplink();
    await this.enterMobilenumber(mobileNo);
    await this.clicksendOTP();
  }

  async requestOTPWithEmail(email: string) {
    await this.clickSignuplink();
    await this.selectEmailTab();
    await this.enterEmail(email);
    await this.clicksendOTP();
  }

  async verifyOTP(otp: string) {
    await this.enterOTP(otp);
    await this.clickVerifyOTP();
  }

  async fillSignupform(
    firstName: string,
    middleName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string,
    acceptTerms: boolean,
  ) {
    await this.firstnamesignup.fill(firstName);
    await this.middlenamesignup.fill(middleName);
    await this.lastnamesignup.fill(lastName);
    await this.emailsignup.fill(email);
    await this.passwordsignup.fill(password);
    await this.confirmpasswordsignup.fill(confirmPassword);
    if (acceptTerms) {
      await this.checkboxsignup.check();
    }
  }

  // ---------- checks ----------

  async verifySignupPage() {
    await expect(this.mobilenofield).toBeVisible();
    await expect(this.sendOTPbtn).toBeVisible();
  }

  async verifyOTPRequested() {
    await expect(this.otpfield).toBeVisible();
  }

  async verifyOTPNotRequested() {
    await expect(this.otpfield).toBeHidden();
    await expect(this.sendOTPbtn).toBeVisible();
  }

  async verifySignupForm() {
    await expect(this.firstnamesignup).toBeVisible();
    await expect(this.passwordsignup).toBeVisible();
    await expect(this.submitsignup).toBeVisible();
  }

  async verifyStillOnSignupForm() {
    await expect(this.firstnamesignup).toBeVisible();
    await expect(this.submitsignup).toBeVisible();
  }

  async verifyValidationError() {
    await expect(this.validationmsg).toBeVisible();
  }

  async verifySignupSuccess() {
    await expect(this.successmsg).toBeVisible();
  }
}
