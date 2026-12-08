import { expect, Locator, Page } from "@playwright/test";

export class Loginpage {
  readonly page: Page;
  readonly mobilenumberfield: Locator;
  readonly passwordfield: Locator;
  readonly signupbtn: Locator;
  readonly pmlilogo: Locator;
  readonly signinheading: Locator;
  readonly companylogo: Locator;
  readonly failuremsg: Locator;
  readonly emailfield: Locator;
  readonly emailfieldlogin: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mobilenumberfield = page.getByRole("spinbutton", {
      name: "Mobile Number",
    });
    this.passwordfield = page.getByRole("textbox", { name: "password" });
    this.signupbtn = page.getByRole("button", { name: "Sign in" });
    this.pmlilogo = page.getByRole("img", { name: "Logo" });
    this.signinheading = page.getByRole("heading", { name: "Sign In" });
    this.companylogo = page.getByRole("link", { name: "Logo" });

    // Found by its text instead of div + nth(5), so it doesn't break when the layout changes
    this.failuremsg = page.getByText("The username and password you", {
      exact: false,
    });

    // The "Email" tab. The email field's label also says "Email", so take the first match (the tab)
    this.emailfieldlogin = page.getByText("Email", { exact: true }).first();
    this.emailfield = page.getByRole("textbox", { name: "Email" });
  }

  async goto() {
    await this.page.goto("http://192.168.50.11:8007/auth");
  }

  // ---------- small actions ----------

  async enterMobileNumber(mobileNo: string) {
    await this.mobilenumberfield.fill(mobileNo);
  }

  async selectEmailTab() {
    await this.emailfieldlogin.click();
  }

  async enterEmail(email: string) {
    await this.emailfield.fill(email);
  }

  async enterPassword(password: string) {
    await this.passwordfield.fill(password);
  }

  async clickSignIn() {
    await this.signupbtn.click();
  }

  // ---------- full login flows (for valid / wrong-credential tests) ----------

  async loginProcess(mobileNo: string, password: string) {
    await this.enterMobileNumber(mobileNo);
    await this.enterPassword(password);
    await this.clickSignIn();
  }

  async loginProcessemail(email: string, password: string) {
    await this.selectEmailTab();
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickSignIn();
  }

  // ---------- checks ----------

  async verifyLandingpage() {
    await expect(this.pmlilogo).toBeVisible();
    await expect(this.signinheading).toContainText("Sign In");
    await expect(this.mobilenumberfield).toBeVisible();
    await expect(this.passwordfield).toBeVisible();
    await expect(this.signupbtn).toBeVisible();
  }

  async verifyLoginsuccess() {
    await expect(this.page).toHaveURL(/\/dashboard/);
    await expect(this.companylogo).toBeVisible();
  }

  async verifyLoginfailure() {
    await expect(this.failuremsg).toBeVisible();
  }

  // Works on both the Mobile Number and the Email tab
  async verifyStillonLoginpage() {
    await expect(this.page).not.toHaveURL(/\/dashboard/);
    await expect(this.passwordfield).toBeVisible();
    await expect(this.signupbtn).toBeVisible();
  }

  // For empty / invalid input: Sign in stays disabled and the user stays on the login page
  async verifySigninDisabled() {
    await expect(this.signupbtn).toBeDisabled();
    await this.verifyStillonLoginpage();
  }
}
