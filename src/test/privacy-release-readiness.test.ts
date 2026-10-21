import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Privacy, Backend Security & Release Readiness Audit", () => {
  const rootDir = path.resolve(__dirname, "../../");

  it("ensures .env is excluded from git tracking in .gitignore", () => {
    const gitignorePath = path.join(rootDir, ".gitignore");
    const content = fs.readFileSync(gitignorePath, "utf-8");
    expect(content).toContain(".env");
    expect(content).toContain(".env.*");
  });

  it("verifies Android permissions in AndroidManifest.xml are strictly necessary", () => {
    const manifestPath = path.join(rootDir, "android/app/src/main/AndroidManifest.xml");
    const manifest = fs.readFileSync(manifestPath, "utf-8");

    // Must have needed hardware permissions
    expect(manifest).toContain("android.permission.INTERNET");
    expect(manifest).toContain("android.permission.CAMERA");
    expect(manifest).toContain("android.permission.RECORD_AUDIO");

    // Must NOT have dangerous unnecessary permissions like SMS, READ_CONTACTS, or READ_EXTERNAL_STORAGE
    expect(manifest).not.toContain("android.permission.READ_SMS");
    expect(manifest).not.toContain("android.permission.SEND_SMS");
    expect(manifest).not.toContain("android.permission.READ_CONTACTS");
    expect(manifest).not.toContain("android.permission.READ_CALL_LOG");
  });

  it("verifies iOS Info.plist has user-facing permission descriptions", () => {
    const plistPath = path.join(rootDir, "ios/App/App/Info.plist");
    const plist = fs.readFileSync(plistPath, "utf-8");

    expect(plist).toContain("NSCameraUsageDescription");
    expect(plist).toContain("NSMicrophoneUsageDescription");
    expect(plist).toContain("NSSpeechRecognitionUsageDescription");
    expect(plist).toContain("NSLocationWhenInUseUsageDescription");

    // Confirm descriptions mention Raita Mitra
    expect(plist).toContain("<string>Raita Mitra requires camera access");
    expect(plist).toContain("<string>Raita Mitra requires microphone access");
  });

  it("verifies Supabase Edge Functions enforce payload validation and size boundaries", () => {
    const cropAnalyzePath = path.join(rootDir, "supabase/functions/crop-analyze/index.ts");
    const cropContent = fs.readFileSync(cropAnalyzePath, "utf-8");
    expect(cropContent).toContain("MAX_BASE64_LENGTH");
    expect(cropContent).toContain("status: 413");

    const farmerChatPath = path.join(rootDir, "supabase/functions/farmer-chat/index.ts");
    const chatContent = fs.readFileSync(farmerChatPath, "utf-8");
    expect(chatContent).toContain("sanitizedMessages");
    expect(chatContent).toContain("messages.slice(-20)");
    expect(chatContent).toContain("Agriculture Focus");
    expect(chatContent).toContain("1800-180-1551");
  });

  it("verifies PrivacyDialog explains data handling for location, photos, audio, and chat", () => {
    const privacyPath = path.join(rootDir, "src/components/PrivacyDialog.tsx");
    expect(fs.existsSync(privacyPath)).toBe(true);
    const privacyContent = fs.readFileSync(privacyPath, "utf-8");

    expect(privacyContent).toContain("Location Data");
    expect(privacyContent).toContain("Crop Photos & Camera");
    expect(privacyContent).toContain("Voice Recordings & Microphone");
    expect(privacyContent).toContain("Chat Inquiries & History");
    expect(privacyContent).toContain("1800-180-1551");
  });

  it("verifies Government Schemes define required documents, deadlines, and official portals", () => {
    const schemesPath = path.join(rootDir, "src/components/SchemesTab.tsx");
    const schemesContent = fs.readFileSync(schemesPath, "utf-8");

    expect(schemesContent).toContain("requiredDocuments");
    expect(schemesContent).toContain("deadline");
    expect(schemesContent).toContain("portalName");
    expect(schemesContent).toContain("pmkisan.gov.in");
    expect(schemesContent).toContain("pmfby.gov.in");
    expect(schemesContent).toContain("soilhealth.dac.gov.in");
  });
});
