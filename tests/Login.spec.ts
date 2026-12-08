import { test } from "@playwright/test";
import { Loginpage } from "../Paje Objects/Loginpage";

test.describe("Sign-In", () => {
  let LoginPage: Loginpage;

  test.beforeEach(async ({ page }) => {
    LoginPage = new Loginpage(page);
    await LoginPage.goto();
  });

  test("Verify all the UI elements load successfully", async () => {
    await LoginPage.verifyLandingpage();
  });

  // ---------- Valid login ----------

  test("Valid login with mobile number", async () => {
    await LoginPage.loginProcess("9861616161", "Nepal@123");
    await LoginPage.verifyLoginsuccess();
  });

  test("Valid login with email", async () => {
    await LoginPage.loginProcessemail("pmyan@gmail.com", "Nepal@123");
    await LoginPage.verifyLoginsuccess();
  });

  // ---------- Wrong credentials ----------

  test("Unregistered mobile number shows an error", async () => {
    await LoginPage.loginProcess("9800000000", "Nepal@123");
    await LoginPage.verifyLoginfailure();
  });

  test("Unregistered email shows an error", async () => {
    await LoginPage.loginProcessemail("prarthanam@gmail.com", "Nepal@123");
    await LoginPage.verifyLoginfailure();
  });

  test("Invalid password with mobile number shows an error", async () => {
    await LoginPage.loginProcess("9861616161", "China@123");
    await LoginPage.verifyLoginfailure();
  });

  test("Invalid password with email shows an error", async () => {
    await LoginPage.loginProcessemail("pmyan@gmail.com", "China@123");
    await LoginPage.verifyLoginfailure();
  });

  // ---------- Empty fields (no click: Sign in should stay disabled) ----------

  test("Empty mobile number keeps Sign in disabled", async () => {
    await LoginPage.enterPassword("Nepal@123");
    await LoginPage.verifySigninDisabled();
  });

  test("Empty email keeps Sign in disabled", async () => {
    await LoginPage.selectEmailTab();
    await LoginPage.enterPassword("Nepal@123");
    await LoginPage.verifySigninDisabled();
  });

  test("Empty password with mobile number keeps Sign in disabled", async () => {
    await LoginPage.enterMobileNumber("9861616161");
    await LoginPage.verifySigninDisabled();
  });

  test("Empty password with email keeps Sign in disabled", async () => {
    await LoginPage.selectEmailTab();
    await LoginPage.enterEmail("pmyan@gmail.com");
    await LoginPage.verifySigninDisabled();
  });

  test("Empty mobile number and password keeps Sign in disabled", async () => {
    await LoginPage.clickSignIn();
    await LoginPage.verifySigninDisabled();
  });

  // ---------- Mobile number format ----------

  test("Incomplete mobile number keeps Sign in disabled", async () => {
    await LoginPage.enterMobileNumber("98000");
    await LoginPage.enterPassword("Nepal@123");
    await LoginPage.verifySigninDisabled();
  });

  test("Mobile number longer than 10 digits keeps Sign in disabled", async () => {
    await LoginPage.enterMobileNumber("98000000000000000");
    await LoginPage.enterPassword("Nepal@123");
    await LoginPage.verifySigninDisabled();
  });
});
