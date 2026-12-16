
// /* =========================================================
//    THE HUMAN EDGE — SUBMISSION BACKEND
//    Google Apps Script | Code.gs
// ========================================================= */

// const APP_CONFIG = {
//   FOLDER_ID: "17h56tO4-0rAM-HOdD7SWR05KTRTAG59T",
//   SPREADSHEET_ID: "1-LLrOFokiWNmdYd8LEGj0ftSFLHX4wsBgqyl8BiML0w",
//   SHEET_NAME: "Submissions",

//   MAX_MB: 10,

//   // Must match the frontend deadline.
//   DEADLINE: "2026-12-15T23:59:59+05:30",

//   EMAIL_FROM_NAME: "The Human Edge | Trinity College London",

//   // Optional public PNG image URL for the email header.
//   LOCKUP_URL: "https://drive.google.com/uc?export=view&id=1Zmx3j2QVf8HipcDYv7GfHAeRzZ9ckXfs",
// };


// /* =========================================================
//    ALLOWED OPTIONS
// ========================================================= */

// const ALLOWED_THEMES = [
//   "Change and Delivery at Scale",
//   "Measurable Outcomes",
//   "Whole-School Practice"
// ];

// const ALLOWED_FORMATS = [
//   "White Paper",
//   "Published Research",
//   "Case Study",
//   "Poster Display"
// ];

// const ALLOWED_FILES = {
//   pdf: {
//     mime: "application/pdf"
//   },
//   doc: {
//     mime: "application/msword"
//   },
//   docx: {
//     mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
//   },
//   jpg: {
//     mime: "image/jpeg"
//   },
//   jpeg: {
//     mime: "image/jpeg"
//   },
//   png: {
//     mime: "image/png"
//   }
// };


// /* =========================================================
//    SPREADSHEET HEADERS
// ========================================================= */

// const SHEET_HEADERS = [
//   "Timestamp",
//   "Reference",
//   "Full Name",
//   "Email",
//   "Mobile",
//   "Designation",
//   "Organisation",
//   "Organisation Type",
//   "Board",
//   "City",
//   "State",
//   "Paper Title",
//   "Theme",
//   "Format",
//   "Abstract",
//   "Keywords",
//   "Funding Interest",

//   "Co-author 1 Name",
//   "Co-author 1 Organisation",
//   "Co-author 1 Email",

//   "Co-author 2 Name",
//   "Co-author 2 Organisation",
//   "Co-author 2 Email",

//   "Co-author 3 Name",
//   "Co-author 3 Organisation",
//   "Co-author 3 Email",

//   "File Name",
//   "File URL",
//   "Ownership & Compliance Consent",
//   "Presentation & Licensing Consent",
//   "Status"
// ];


// /* =========================================================
//    JSON RESPONSE
// ========================================================= */

// function jsonResponse_(payload) {
//   return ContentService
//     .createTextOutput(JSON.stringify(payload))
//     .setMimeType(ContentService.MimeType.JSON);
// }


// /* =========================================================
//    MAIN POST HANDLER
// ========================================================= */

// function doPost(e) {

//   const lock = LockService.getScriptLock();
//   let lockAcquired = false;

//   try {

//     /* ---------- 1. CHECK REQUEST ---------- */

//     if (!e || !e.postData || !e.postData.contents) {
//       throw new Error("No submission data received.");
//     }

//     const data = JSON.parse(e.postData.contents);

//     if (!data || typeof data !== "object" || Array.isArray(data)) {
//       throw new Error("Invalid submission data.");
//     }


//     /* ---------- 2. SPAM PROTECTION ---------- */

//     if (String(data.hp_field || "").trim() !== "") {
//       throw new Error("Submission rejected.");
//     }


//     /* ---------- 3. DEADLINE VALIDATION ---------- */

//     const deadline = new Date(APP_CONFIG.DEADLINE).getTime();

//     if (!Number.isFinite(deadline) || Date.now() > deadline) {
//       throw new Error("The submission deadline has passed.");
//     }


//     /* ---------- 4. REQUIRED FIELD VALIDATION ---------- */

//     const requiredFields = [
//       ["name", "Full name", 200],
//       ["email", "Email address", 254],
//       ["phone", "Mobile number", 50],
//       ["designation", "Designation", 200],
//       ["organisation", "Organisation", 300],
//       ["organisation_type", "Organisation type", 200],
//       ["board", "Board", 200],
//       ["city", "City", 150],
//       ["state", "State", 150],
//       ["title", "Paper title", 500],
//       ["theme", "Theme", 200],
//       ["format", "Format", 100],
//       ["abstract", "Abstract", 10000]
//     ];

//     requiredFields.forEach(function (field) {

//       const key = field[0];
//       const label = field[1];
//       const maxLength = field[2];

//       if (typeof data[key] !== "string" || !data[key].trim()) {
//         throw new Error(label + " is required.");
//       }

//       if (data[key].trim().length > maxLength) {
//         throw new Error(label + " exceeds the maximum allowed length.");
//       }

//     });


//     /* ---------- 5. OPTIONAL FIELD VALIDATION ---------- */

//     const keywords = String(data.keywords || "").trim();
//     const fundingInterest = String(data.funding_interest || "").trim();

//     if (keywords.length > 1000) {
//       throw new Error("Keywords exceed the maximum allowed length.");
//     }

//     if (fundingInterest.length > 1000) {
//       throw new Error("Funding interest exceeds the maximum allowed length.");
//     }


//     /* ---------- 6. THEME AND FORMAT VALIDATION ---------- */

//     const theme = data.theme.trim();
//     const format = data.format.trim();

//     if (ALLOWED_THEMES.indexOf(theme) === -1) {
//       throw new Error("Please select a valid theme.");
//     }

//     if (ALLOWED_FORMATS.indexOf(format) === -1) {
//       throw new Error("Please select a valid format.");
//     }


//     /* ---------- 7. EMAIL VALIDATION ---------- */

//     const email = data.email.trim();

//     if (
//       email.length > 254 ||
//       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
//     ) {
//       throw new Error("Please enter a valid email address.");
//     }


//     /* ---------- 8. MOBILE VALIDATION ---------- */

//     const phone = data.phone.replace(/\D/g, "");

//     if (!/^\d{10}$/.test(phone)) {
//       throw new Error(
//         "Mobile number must contain exactly 10 digits without the country code."
//       );
//     }


//     /* ---------- 9. CO-AUTHOR VALIDATION ---------- */

//     let coauthors = [];

//     try {

//       if (Array.isArray(data.coauthors)) {
//         coauthors = data.coauthors;
//       } else if (data.coauthors) {
//         coauthors = JSON.parse(data.coauthors);
//       }

//     } catch (error) {
//       throw new Error("Invalid co-author information.");
//     }

//     if (!Array.isArray(coauthors)) {
//       throw new Error("Invalid co-author information.");
//     }

//     // Ignore completely empty rows before applying the maximum.
//     coauthors = coauthors.filter(function (author) {

//       if (!author || typeof author !== "object" || Array.isArray(author)) {
//         throw new Error("Invalid co-author information.");
//       }

//       return (
//         String(author.name || "").trim() ||
//         String(author.organisation || "").trim() ||
//         String(author.email || "").trim()
//       );

//     });

//     if (coauthors.length > 3) {
//       throw new Error("A maximum of 3 co-authors is allowed.");
//     }

//     coauthors = coauthors.map(function (author, index) {

//       const authorName = String(author.name || "").trim();
//       const authorOrganisation = String(author.organisation || "").trim();
//       const authorEmail = String(author.email || "").trim();

//       if (!authorName || !authorOrganisation || !authorEmail) {
//         throw new Error(
//           "Please complete all details for co-author " + (index + 1) + "."
//         );
//       }

//       if (authorName.length > 200 || authorOrganisation.length > 300) {
//         throw new Error(
//           "Co-author " + (index + 1) + " details are too long."
//         );
//       }

//       if (
//         authorEmail.length > 254 ||
//         !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)
//       ) {
//         throw new Error(
//           "Please enter a valid email for co-author " + (index + 1) + "."
//         );
//       }

//       return {
//         name: authorName,
//         organisation: authorOrganisation,
//         email: authorEmail
//       };

//     });


//     /* ---------- 10. CONSENT VALIDATION ---------- */

//     // if (
//     //   data.consent !== true &&
//     //   data.consent !== "true" &&
//     //   data.consent !== "on"
//     // ) {
//     //   throw new Error("You must agree to the terms before submitting.");
//     // }
//     /* ---------- CONSENT VALIDATION ---------- */

//     const ownershipConsent =
//       data.consent_ownership === true ||
//       data.consent_ownership === "true" ||
//       data.consent_ownership === "on";

//     const presentationConsent =
//       data.consent_presentation === true ||
//       data.consent_presentation === "true" ||
//       data.consent_presentation === "on";

//     if (!ownershipConsent) {
//       throw new Error(
//         "Please confirm the submission ownership and compliance declaration."
//       );
//     }

//     if (!presentationConsent) {
//       throw new Error(
//         "Please confirm the presentation and licensing declaration."
//       );
//     }


//     /* ---------- 11. FILE VALIDATION ---------- */

//     const fileName = String(data.fileName || "").trim();
//     const fileData = String(data.fileData || "");

//     if (!fileName || !fileData) {
//       throw new Error("Please attach your submission file.");
//     }

//     if (fileName.length > 255) {
//       throw new Error("The filename is too long.");
//     }

//     const extensionMatch = fileName.match(/\.([^.]+)$/);
//     const extension = extensionMatch
//       ? extensionMatch[1].toLowerCase()
//       : "";

//     const fileType = ALLOWED_FILES[extension];

//     if (!fileType) {
//       throw new Error(
//         "Only PDF, DOC, DOCX, JPG, JPEG and PNG files are accepted."
//       );
//     }

//     // Check Base64 structure.
//     if (
//       fileData.length % 4 !== 0 ||
//       !/^[A-Za-z0-9+/]*={0,2}$/.test(fileData)
//     ) {
//       throw new Error("The uploaded file data is invalid.");
//     }

//     // Calculate decoded file size.
//     const estimatedBytes =
//       Math.floor(fileData.length * 3 / 4) -
//       (fileData.endsWith("==") ? 2 : fileData.endsWith("=") ? 1 : 0);

//     if (estimatedBytes <= 0) {
//       throw new Error("The uploaded file is empty.");
//     }

//     if (estimatedBytes > APP_CONFIG.MAX_MB * 1024 * 1024) {
//       throw new Error(
//         "The file exceeds the " + APP_CONFIG.MAX_MB + " MB limit."
//       );
//     }

//     // Decode and verify file signature.
//     const bytes = Utilities.base64Decode(fileData);

//     if (bytes.length !== estimatedBytes) {
//       throw new Error("The uploaded file data is invalid.");
//     }

//     if (!isValidFileSignature_(bytes, extension)) {
//       throw new Error("The file content does not match its file extension.");
//     }


//     /* ---------- 12. ACQUIRE LOCK ---------- */

//     lock.waitLock(20000);
//     lockAcquired = true;


//     /* ---------- 13. OPEN DRIVE AND SHEET ---------- */

//     const folder = DriveApp.getFolderById(APP_CONFIG.FOLDER_ID);

//     const spreadsheet = SpreadsheetApp.openById(
//       APP_CONFIG.SPREADSHEET_ID
//     );

//     let sheet = spreadsheet.getSheetByName(APP_CONFIG.SHEET_NAME);

//     if (!sheet) {
//       sheet = spreadsheet.insertSheet(APP_CONFIG.SHEET_NAME);
//     }


//     /* ---------- 14. CREATE HEADERS ---------- */

//     if (sheet.getLastRow() === 0) {

//       sheet
//         .getRange(1, 1, 1, SHEET_HEADERS.length)
//         .setValues([SHEET_HEADERS]);

//       sheet.setFrozenRows(1);

//     } else {

//       // Prevent writing 30-column rows into an old 14-column sheet.
//       const existingHeaders = sheet
//         .getRange(1, 1, 1, SHEET_HEADERS.length)
//         .getDisplayValues()[0];

//       const headersMatch = SHEET_HEADERS.every(function (header, index) {
//         return existingHeaders[index] === header;
//       });

//       if (!headersMatch) {
//         throw new Error(
//           "The spreadsheet headers do not match the current submission format. " +
//           "Please back up the existing sheet and create a new sheet named " +
//           APP_CONFIG.SHEET_NAME + " with the current 30-column format."
//         );
//       }

//     }


//     /* ---------- 15. GENERATE REFERENCE ---------- */

//     const ref = "HE-" +
//       Utilities.formatDate(
//         new Date(),
//         Session.getScriptTimeZone(),
//         "yyyyMMdd"
//       ) +
//       "-" +
//       Utilities.getUuid().split("-")[0].toUpperCase();


//     /* ---------- 16. PREPARE FILE ---------- */

//     const safeFileName = fileName
//       .replace(/[\\/:*?"<>|#%{}[\]~]/g, "_")
//       .substring(0, 180);

//     const blob = Utilities.newBlob(
//       bytes,
//       fileType.mime,
//       ref + "_" + safeFileName
//     );


//     /* ---------- 17. SAVE FILE TO DRIVE ---------- */

//     const savedFile = folder.createFile(blob);


//     /* ---------- 18. PREPARE CO-AUTHOR COLUMNS ---------- */

//     const coAuthorColumns = [];

//     for (let i = 0; i < 3; i++) {

//       const author = coauthors[i] || {};

//       coAuthorColumns.push(
//         author.name || "",
//         author.organisation || "",
//         author.email || ""
//       );

//     }


//     /* ---------- 19. PREPARE SPREADSHEET ROW ---------- */

//     const row = [

//       new Date(),
//       ref,
//       data.name.trim(),
//       email,
//       phone,
//       data.designation.trim(),
//       data.organisation.trim(),
//       data.organisation_type.trim(),
//       data.board.trim(),
//       data.city.trim(),
//       data.state.trim(),
//       data.title.trim(),
//       theme,
//       format,
//       data.abstract.trim(),
//       keywords,
//       fundingInterest,

//       ...coAuthorColumns,

//       // savedFile.getName(),
//       // savedFile.getUrl(),
//       // "Yes",
//       // "Received"
//       savedFile.getName(),
//       savedFile.getUrl(),
//       ownershipConsent ? "Agreed" : "Not Agreed",
//       presentationConsent ? "Agreed" : "Not Agreed",
//       "Received"

//     ];


//     /* ---------- 20. SAVE SUBMISSION ---------- */

//     try {

//       sheet.appendRow(row);
//       SpreadsheetApp.flush();

//     } catch (sheetError) {

//       // Remove uploaded file if spreadsheet recording fails.
//       savedFile.setTrashed(true);

//       throw new Error(
//         "The submission could not be recorded. Please try again."
//       );

//     }


//     /* ---------- 21. SEND CONFIRMATION EMAIL ---------- */

//     let emailSent = true;

//     try {

//       sendConfirmationEmail_({

//         name: data.name.trim(),
//         email: email,
//         ref: ref,
//         title: data.title.trim(),
//         theme: theme,
//         format: format

//       });

//     } catch (emailError) {

//       emailSent = false;

//       console.error(
//         "Confirmation email failed:",
//         emailError
//       );

//     }


//     /* ---------- 22. SUCCESS RESPONSE ---------- */

//     return jsonResponse_({

//       ok: true,
//       ref: ref,
//       emailSent: emailSent,
//       message: "Submission received successfully."

//     });


//   } catch (error) {

//     console.error("Submission error:", error);

//     return jsonResponse_({

//       ok: false,
//       error: error.message || "Submission could not be completed."

//     });

//   } finally {

//     if (lockAcquired && lock.hasLock()) {
//       lock.releaseLock();
//     }

//   }

// }


// /* =========================================================
//    FILE SIGNATURE VALIDATION
// ========================================================= */

// function isValidFileSignature_(bytes, ext) {

//   function startsWith(values) {

//     return values.every(function (value, index) {

//       return (bytes[index] & 255) === value;

//     });

//   }

//   if (ext === "pdf") {
//     return startsWith([0x25, 0x50, 0x44, 0x46, 0x2D]);
//   }

//   if (ext === "png") {
//     return startsWith([
//       0x89, 0x50, 0x4E, 0x47,
//       0x0D, 0x0A, 0x1A, 0x0A
//     ]);
//   }

//   if (ext === "jpg" || ext === "jpeg") {
//     return startsWith([0xFF, 0xD8, 0xFF]);
//   }

//   if (ext === "doc") {
//     return startsWith([0xD0, 0xCF, 0x11, 0xE0]);
//   }

//   if (ext === "docx") {
//     return startsWith([0x50, 0x4B, 0x03, 0x04]);
//   }

//   return false;

// }


// /* =========================================================
//    CONFIRMATION EMAIL
// ========================================================= */

// function sendConfirmationEmail_(data) {

//   const safe = function (value) {
//     return escapeHtml_(value);
//   };

//   const details = [

//     ["Reference Number", data.ref],
//     ["Paper Title", data.title],
//     ["Theme", data.theme],
//     ["Format", data.format]

//   ];

//   const rows = details.map(function (item) {

//     return `
//       <tr>
//         <td style="padding:11px 14px;color:#695467;border-bottom:1px solid #EBD8E7;">
//           ${safe(item[0])}
//         </td>

//         <td style="padding:11px 14px;color:#6A215F;font-weight:bold;overflow-wrap:anywhere;border-bottom:1px solid #EBD8E7;">
//           ${safe(item[1])}
//         </td>
//       </tr>
//     `;

//   }).join("");


//   /* ---------- EMAIL HEADER IMAGE ---------- */

//   const titleBlock = APP_CONFIG.LOCKUP_URL

//     ? `<img
//         src="${safe(APP_CONFIG.LOCKUP_URL)}"
//         alt="The Human Edge"
//         width="320"
//         style="display:block;margin:0 auto;max-width:80%;height:auto;border:0;"
//       >`

//     : `<h1 style="margin:0;font-family:'Overpass',Arial,Helvetica,sans-serif;font-size:36px;font-weight:normal;">
//          The Human Edge
//        </h1>`;


//   /* ---------- HTML EMAIL BODY ---------- */

//   const htmlBody = `

//   <div style="margin:0;background:#F8F0EC;padding:28px 12px;font-family:'Overpass',Arial,Helvetica,sans-serif;color:#302333;">

//     <div style="max-width:600px;margin:auto;background:#FFFCF7;border:1px solid #EAD9E2;border-radius:14px;overflow:hidden;">

//       <div style="background:#6A215F;padding:34px 24px;text-align:center;color:#FFF8EF;">

//           <img
//               src="https://drive.google.com/uc?export=view&id=1T86OkSmSk4f1jEHjDOg7LOSLy-aEiVxc"
//               alt="Trinity College London"
//               width="150"
//               style="display:block;margin:0 auto 18px;width:150px;max-width:60%;height:auto;border:0;outline:none;"
//           >

//           <img
//               src="${safe(APP_CONFIG.LOCKUP_URL)}"
//               alt="The Human Edge"
//               width="320"
//               style="display:block;margin:0 auto;max-width:100%;width:320px;height:auto;border:0;outline:none;text-decoration:none;"
//           >

//           <p style="margin:18px 0 0;font-size:12px;letter-spacing:2px;font-family:'Overpass',Arial,sans-serif;">
//               A NATIONAL CONFERENCE
//           </p>

//           <p style="margin:8px 0 0;font-size:13px;font-family:'Overpass',Arial,sans-serif;">
//               Call for Papers
//           </p>

//       </div>


//       <div style="padding:32px 26px 12px;text-align:center;">

//         <div style="margin:0 auto 18px;width:52px;height:52px;line-height:52px;border-radius:50%;background:#6A215F;color:#fff;font-size:28px;">
//           &#10003;
//         </div>

//         <p style="margin:0 0 10px;color:#6A215F;font-size:11px;font-weight:bold;letter-spacing:2px;">
//           SUBMISSION CONFIRMED
//         </p>

//         <h2 style="margin:0 0 20px;color:#6A215F;font-family:'Overpass',Arial,Helvetica,sans-serif;font-size:29px;font-weight:normal;">
//           Thank You for Your Contribution!
//         </h2>

//         <p style="font-size:15px;line-height:1.8;">
//           Dear <strong>${safe(data.name)}</strong>,
//         </p>

//         <p style="font-size:14px;line-height:1.9;color:#514550;">
//           Thank you for submitting your work to
//           <strong style="color:#6A215F;">The Human Edge</strong>,
//           a national conference by Trinity College London.
//           We have successfully received your submission.
//         </p>

//       </div>


//       <div style="padding:16px 24px 28px;">

//         <div style="padding:0 0 12px;text-align:center;color:#6A215F;font-size:12px;font-weight:bold;letter-spacing:2px;">
//           SUBMISSION DETAILS
//         </div>

//         <table
//           role="presentation"
//           width="100%"
//           cellspacing="0"
//           cellpadding="0"
//           style="background:#F6E8F1;border:1px solid #EBD3E4;border-radius:9px;font-size:13px;"
//         >
//           ${rows}
//         </table>

//         <p style="margin:22px 0;color:#695467;font-size:13px;line-height:1.8;text-align:center;">
//           Please keep your reference number for your records and future correspondence.
//         </p>

//         <p style="margin:24px 0;color:#6A215F;font-family:'Overpass',Arial,Helvetica,sans-serif;font-size:21px;font-style:italic;text-align:center;">
//           Thank you for contributing to The Human Edge.
//         </p>

//         <p style="font-size:14px;line-height:1.8;">
//           Regards,<br>
//           <strong style="color:#6A215F;">Trinity College India Team</strong><br>
//           Trinity College London
//         </p>

//       </div>


//       <div style="background:#4D1747;padding:23px 15px;text-align:center;color:#F0D39A;">

//         <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;">
//           ARTS &bull; EDUCATION &bull; SKILLS &bull; CAREERS &bull; FUTURE READINESS
//         </p>

//         <p style="margin:0;color:#F6EAF3;font-size:11px;">
//           The Human Edge | Call for Papers
//         </p>

//       </div>

//     </div>

//     <p style="margin:18px auto 0;max-width:600px;text-align:center;color:#887A86;font-size:11px;">
//       This is an automated submission confirmation.
//     </p>

//   </div>

//   `;


//   /* ---------- PLAIN TEXT EMAIL ---------- */

//   const plainBody =

//     "Dear " + data.name + ",\n\n" +

//     "Thank you for submitting your work to The Human Edge, " +
//     "a national conference by Trinity College London.\n\n" +

//     "Your submission has been received successfully.\n\n" +

//     "Reference Number: " + data.ref + "\n" +
//     "Paper Title: " + data.title + "\n" +
//     "Breakout Topic: " + data.theme + "\n" +
//     "Format: " + data.format + "\n\n" +

//     "Please retain this reference number for your records.\n\n" +

//     "Regards,\n" +
//     "Trinity College India Team\n" +
//     "Trinity College London";


//   /* ---------- SEND EMAIL ---------- */

//   MailApp.sendEmail({

//     to: data.email,

//     // bcc: "humanedge@trinitycollege.in",
//     bcc: "hr@iktaraa.com",

//     subject: "Submission Confirmation - The Human Edge",

//     body: plainBody,

//     htmlBody: htmlBody,

//     name: APP_CONFIG.EMAIL_FROM_NAME

//   });

// }


// /* =========================================================
//    HTML ESCAPING
// ========================================================= */

// function escapeHtml_(value) {

//   return String(value == null ? "" : value)

//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;")
//     .replace(/'/g, "&#39;");

// }


/* =========================================================
   THE HUMAN EDGE — CONFERENCE REGISTRATION BACKEND
   Google Apps Script | Code.gs
========================================================= */

const APP_CONFIG = {
  SPREADSHEET_ID: "1-LLrOFokiWNmdYd8LEGj0ftSFLHX4wsBgqyl8BiML0w",
  SHEET_NAME: "Submissions-02",

  // Leave blank to keep registration open.
  // Example: "2027-01-20T23:59:59+05:30"
  DEADLINE: "",

  EMAIL_FROM_NAME: "The Human Edge | Trinity College London",

  BCC_EMAIL: "hr@iktaraa.com",

  LOCKUP_URL: "https://drive.google.com/uc?export=view&id=1Zmx3j2QVf8HipcDYv7GfHAeRzZ9ckXfs",

  TRINITY_LOGO_URL: "https://drive.google.com/uc?export=view&id=1T86OkSmSk4f1jEHjDOg7LOSLy-aEiVxc"
};


/* =========================================================
   SPREADSHEET HEADERS
========================================================= */

const SHEET_HEADERS = [
  "Timestamp",
  "Reference",
  "Title",
  "Full Name",
  "Email",
  "Mobile",
  "Designation",
  "Other Designation",
  "Organisation",
  "Institution Type",
  "Board or Curriculum",
  "City and State",
  "Student Strength",
  "Breakout Topic - First Choice",
  "Breakout Topic - Second Choice",
  "Call for Papers",
  "Paper Submission Link",
  "Accessibility Requirements",
  "Dietary Requirements",
  "Privacy Consent",
  "Terms Consent",
  "Status"
];


/* =========================================================
   JSON RESPONSE
========================================================= */

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}


/* =========================================================
   MAIN POST HANDLER
========================================================= */

function doPost(e) {

  const lock = LockService.getScriptLock();
  let lockAcquired = false;

  try {

    /* ---------- 1. CHECK REQUEST ---------- */

    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("No registration data received.");
    }

    const data = JSON.parse(e.postData.contents);

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Invalid registration data.");
    }


    /* ---------- 2. SPAM PROTECTION ---------- */

    if (String(data.hp_field || "").trim() !== "") {
      throw new Error("Registration rejected.");
    }


    /* ---------- 3. DEADLINE VALIDATION ---------- */

    if (APP_CONFIG.DEADLINE) {

      const deadline = new Date(APP_CONFIG.DEADLINE).getTime();

      if (!Number.isFinite(deadline)) {
        throw new Error("Registration deadline is incorrectly configured.");
      }

      if (Date.now() > deadline) {
        throw new Error("Registration is now closed.");
      }

    }


    /* ---------- 4. REQUIRED FIELD VALIDATION ---------- */

    const requiredFields = [
      ["title", "Title", 100],
      ["name", "Full name", 200],
      ["email", "Email address", 254],
      ["phone", "Mobile number", 50],
      ["designation", "Designation", 200],
      ["organisation", "Organisation", 300],
      ["institution_type", "Institution type", 200],
      ["board", "Board or curriculum", 200],
      ["city_state", "City and state", 250],
      ["topic1", "First breakout choice", 250],
      ["topic2", "Second breakout choice", 250]
    ];

    requiredFields.forEach(function(field) {

      const key = field[0];
      const label = field[1];
      const maxLength = field[2];

      if (
        typeof data[key] !== "string" ||
        !data[key].trim()
      ) {
        throw new Error(label + " is required.");
      }

      if (data[key].trim().length > maxLength) {
        throw new Error(label + " exceeds the maximum allowed length.");
      }

    });


    /* ---------- 5. OPTIONAL FIELD VALIDATION ---------- */

    const designationOther = String(
      data.designation_other || ""
    ).trim();

    const strength = String(
      data.strength || ""
    ).trim();

    const papers = String(
      data.papers || ""
    ).trim();

    const paperLink = String(
      data.paper_link || ""
    ).trim();

    const accessibility = String(
      data.accessibility || ""
    ).trim();

    const dietary = String(
      data.dietary || ""
    ).trim();

    if (designationOther.length > 200) {
      throw new Error("Other designation is too long.");
    }

    if (strength.length > 100) {
      throw new Error("Student strength is too long.");
    }

    if (accessibility.length > 2000) {
      throw new Error("Accessibility requirements are too long.");
    }

    if (dietary.length > 2000) {
      throw new Error("Dietary requirements are too long.");
    }


    /* ---------- 6. DESIGNATION VALIDATION ---------- */

    if (
      data.designation.trim() === "Other" &&
      !designationOther
    ) {
      throw new Error("Please specify your designation.");
    }


    /* ---------- 7. EMAIL VALIDATION ---------- */

    const email = data.email.trim().toLowerCase();

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error("Please enter a valid email address.");
    }


    /* ---------- 8. MOBILE VALIDATION ---------- */

    const phone = String(data.phone).replace(/\D/g, "");

    if (!/^\d{10}$/.test(phone)) {
      throw new Error(
        "Please enter a valid 10-digit mobile number."
      );
    }


    /* ---------- 9. BREAKOUT CHOICE VALIDATION ---------- */

    const topic1 = data.topic1.trim();
    const topic2 = data.topic2.trim();

    if (topic1.toLowerCase() === topic2.toLowerCase()) {
      throw new Error(
        "Please select two different breakout topics."
      );
    }


    /* ---------- 10. PAPER LINK VALIDATION ---------- */

    if (papers === "Yes") {

      if (!paperLink || !isValidHttpUrl_(paperLink)) {
        throw new Error(
          "Please provide a valid paper submission link."
        );
      }

    }


    /* ---------- 11. CONSENT VALIDATION ---------- */

    const privacyConsent =
      data.consent_privacy === true ||
      data.consent_privacy === "true" ||
      data.consent_privacy === "on";

    const termsConsent =
      data.consent_terms === true ||
      data.consent_terms === "true" ||
      data.consent_terms === "on";

    if (!privacyConsent) {
      throw new Error(
        "Please accept the Privacy Notice and Data Use declaration."
      );
    }

    if (!termsConsent) {
      throw new Error(
        "Please accept the Terms and Conditions."
      );
    }


    /* ---------- 12. ACQUIRE LOCK ---------- */

    lock.waitLock(20000);
    lockAcquired = true;


    /* ---------- 13. OPEN SPREADSHEET ---------- */

    const spreadsheet = SpreadsheetApp.openById(
      APP_CONFIG.SPREADSHEET_ID
    );

    let sheet = spreadsheet.getSheetByName(
      APP_CONFIG.SHEET_NAME
    );

    if (!sheet) {
      sheet = spreadsheet.insertSheet(
        APP_CONFIG.SHEET_NAME
      );
    }


    /* ---------- 14. CREATE / VALIDATE HEADERS ---------- */

    if (sheet.getLastRow() === 0) {

      sheet
        .getRange(1, 1, 1, SHEET_HEADERS.length)
        .setValues([SHEET_HEADERS]);

      sheet.setFrozenRows(1);

    } else {

      const existingHeaders = sheet
        .getRange(1, 1, 1, SHEET_HEADERS.length)
        .getDisplayValues()[0];

      const headersMatch = SHEET_HEADERS.every(
        function(header, index) {
          return existingHeaders[index] === header;
        }
      );

      if (!headersMatch) {
        throw new Error(
          "The headers in Submissions-02 do not match the new registration format. " +
          "Please back up existing data and use a new empty tab."
        );
      }

    }


    /* ---------- 15. GENERATE REFERENCE NUMBER ---------- */

    const ref = "HE-" +
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyyMMdd"
      ) +
      "-" +
      Utilities.getUuid().split("-")[0].toUpperCase();


    /* ---------- 16. PREPARE SPREADSHEET ROW ---------- */

    const row = [

      new Date(),

      ref,

      clean_(data.title),

      clean_(data.name),

      clean_(email),

      clean_(phone),

      clean_(data.designation),

      clean_(designationOther),

      clean_(data.organisation),

      clean_(data.institution_type),

      clean_(data.board),

      clean_(data.city_state),

      clean_(strength),

      clean_(topic1),

      clean_(topic2),

      clean_(papers),

      clean_(paperLink),

      clean_(accessibility),

      clean_(dietary),

      "Agreed",

      "Agreed",

      "Registered"

    ];


    /* ---------- 17. SAVE REGISTRATION ---------- */

    sheet.appendRow(row);

    SpreadsheetApp.flush();


    /* ---------- 18. SEND CONFIRMATION EMAIL ---------- */

    let emailSent = true;

    try {

      sendConfirmationEmail_({

        name: data.name.trim(),

        email: email,

        ref: ref,

        organisation: data.organisation.trim(),

        topic1: topic1,

        topic2: topic2

      });

    } catch (emailError) {

      emailSent = false;

      console.error(
        "Confirmation email failed:",
        emailError
      );

    }


    /* ---------- 19. SUCCESS RESPONSE ---------- */

    return jsonResponse_({

      ok: true,

      ref: ref,

      emailSent: emailSent,

      message: "Registration received successfully."

    });


  } catch (error) {

    console.error("Registration error:", error);

    return jsonResponse_({

      ok: false,

      error: error.message ||
        "Registration could not be completed."

    });

  } finally {

    if (lockAcquired && lock.hasLock()) {
      lock.releaseLock();
    }

  }

}


/* =========================================================
   CLEAN SPREADSHEET VALUES
========================================================= */

function clean_(value) {

  const text = String(
    value == null ? "" : value
  ).trim();

  // Prevent spreadsheet formula injection.
  return /^[=+\-@]/.test(text)
    ? "'" + text
    : text;

}


/* =========================================================
   URL VALIDATION
========================================================= */

function isValidHttpUrl_(value) {

  const url = String(value || "").trim();

  return /^https?:\/\/[^\s]+$/i.test(url);

}


/* =========================================================
   CONFIRMATION EMAIL
========================================================= */

function sendConfirmationEmail_(data) {

  const safe = function(value) {
    return escapeHtml_(value);
  };


  /* ---------- EMAIL HEADER ---------- */

  const headerImage = APP_CONFIG.LOCKUP_URL
    ? `<img
         src="${safe(APP_CONFIG.LOCKUP_URL)}"
         alt="The Human Edge"
         width="320"
         style="display:block;margin:0 auto;max-width:100%;height:auto;border:0;"
       >`
    : `<h1 style="margin:0;font-size:32px;font-weight:normal;">
         The Human Edge
       </h1>`;


  /* ---------- EMAIL BODY ---------- */

  const htmlBody = `

  <div style="
    margin:0;
    background:#F8F0EC;
    padding:28px 12px;
    font-family:Arial,Helvetica,sans-serif;
    color:#302333;
  ">

    <div style="
      max-width:600px;
      margin:auto;
      background:#FFFCF7;
      border:1px solid #EAD9E2;
      border-radius:14px;
      overflow:hidden;
    ">

      <div style="
        background:#6A215F;
        padding:34px 24px;
        text-align:center;
        color:#FFF8EF;
      ">

        <img
          src="${safe(APP_CONFIG.TRINITY_LOGO_URL)}"
          alt="Trinity College London"
          width="150"
          style="display:block;margin:0 auto 18px;max-width:60%;height:auto;border:0;"
        >

        ${headerImage}

        <p style="
          margin:18px 0 0;
          font-size:12px;
          letter-spacing:2px;
        ">
          A NATIONAL CONFERENCE
        </p>

      </div>


      <div style="
        padding:32px 26px 12px;
        text-align:center;
      ">

        <div style="
          margin:0 auto 18px;
          width:52px;
          height:52px;
          line-height:52px;
          border-radius:50%;
          background:#6A215F;
          color:#fff;
          font-size:28px;
        ">
          &#10003;
        </div>

        <p style="
          margin:0 0 10px;
          color:#6A215F;
          font-size:11px;
          font-weight:bold;
          letter-spacing:2px;
        ">
          REGISTRATION CONFIRMED
        </p>

        <h2 style="
          margin:0 0 20px;
          color:#6A215F;
          font-size:29px;
          font-weight:normal;
        ">
          Thank You for Registering!
        </h2>

        <p style="font-size:15px;line-height:1.8;">
          Dear <strong>${safe(data.name)}</strong>,
        </p>

        <p style="
          font-size:14px;
          line-height:1.9;
          color:#514550;
        ">
          Thank you for registering for
          <strong style="color:#6A215F;">
            The Human Edge
          </strong>,
          a national conference by Trinity College London.
          Your registration has been successfully received.
        </p>

      </div>


      <div style="padding:16px 24px 28px;">

        <div style="
          padding:0 0 12px;
          text-align:center;
          color:#6A215F;
          font-size:12px;
          font-weight:bold;
          letter-spacing:2px;
        ">
          REGISTRATION DETAILS
        </div>

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          style="
            background:#F6E8F1;
            border:1px solid #EBD3E4;
            border-radius:9px;
            font-size:13px;
          "
        >

          <tr>
            <td style="padding:11px 14px;color:#695467;border-bottom:1px solid #EBD8E7;">
              Reference Number
            </td>

            <td style="padding:11px 14px;color:#6A215F;font-weight:bold;border-bottom:1px solid #EBD8E7;">
              ${safe(data.ref)}
            </td>
          </tr>

          <tr>
            <td style="padding:11px 14px;color:#695467;border-bottom:1px solid #EBD8E7;">
              Organisation
            </td>

            <td style="padding:11px 14px;color:#6A215F;font-weight:bold;border-bottom:1px solid #EBD8E7;">
              ${safe(data.organisation)}
            </td>
          </tr>

          <tr>
            <td style="padding:11px 14px;color:#695467;border-bottom:1px solid #EBD8E7;">
              First Breakout Choice
            </td>

            <td style="padding:11px 14px;color:#6A215F;font-weight:bold;border-bottom:1px solid #EBD8E7;">
              ${safe(data.topic1)}
            </td>
          </tr>

          <tr>
            <td style="padding:11px 14px;color:#695467;">
              Second Breakout Choice
            </td>

            <td style="padding:11px 14px;color:#6A215F;font-weight:bold;">
              ${safe(data.topic2)}
            </td>
          </tr>

        </table>

        <p style="
          margin:22px 0;
          color:#695467;
          font-size:13px;
          line-height:1.8;
          text-align:center;
        ">
          Please keep your reference number for your records
          and future correspondence.
        </p>

        <p style="
          margin:24px 0;
          color:#6A215F;
          font-size:21px;
          font-style:italic;
          text-align:center;
        ">
          We look forward to welcoming you!
        </p>

        <p style="font-size:14px;line-height:1.8;">
          Regards,<br>
          <strong style="color:#6A215F;">
            Trinity College India Team
          </strong><br>
          Trinity College London
        </p>

      </div>


      <div style="
        background:#4D1747;
        padding:23px 15px;
        text-align:center;
        color:#F0D39A;
      ">

        <p style="
          margin:0 0 10px;
          font-size:11px;
          letter-spacing:2px;
        ">
          ARTS &bull; EDUCATION &bull; SKILLS &bull; CAREERS &bull; FUTURE READINESS
        </p>

        <p style="
          margin:0;
          color:#F6EAF3;
          font-size:11px;
        ">
          The Human Edge | Conference Registration
        </p>

      </div>

    </div>

    <p style="
      margin:18px auto 0;
      max-width:600px;
      text-align:center;
      color:#887A86;
      font-size:11px;
    ">
      This is an automated registration confirmation.
    </p>

  </div>

  `;


  /* ---------- PLAIN TEXT EMAIL ---------- */

  const plainBody =

    "Dear " + data.name + ",\n\n" +

    "Thank you for registering for The Human Edge, " +
    "a national conference by Trinity College London.\n\n" +

    "Your registration has been received successfully.\n\n" +

    "Reference Number: " + data.ref + "\n" +

    "Organisation: " + data.organisation + "\n" +

    "First Breakout Choice: " + data.topic1 + "\n" +

    "Second Breakout Choice: " + data.topic2 + "\n\n" +

    "Please retain this reference number for your records.\n\n" +

    "We look forward to welcoming you!\n\n" +

    "Regards,\n" +

    "Trinity College India Team\n" +

    "Trinity College London";


  /* ---------- SEND EMAIL ---------- */

  const mailOptions = {

    to: data.email,

    bcc: APP_CONFIG.BCC_EMAIL,

    subject: "Registration Confirmation - The Human Edge",

    body: plainBody,

    htmlBody: htmlBody,

    name: APP_CONFIG.EMAIL_FROM_NAME

  };

  MailApp.sendEmail(mailOptions);

}


/* =========================================================
   HTML ESCAPING
========================================================= */

function escapeHtml_(value) {

  return String(value == null ? "" : value)

    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

}


/* =========================================================
   OPTIONAL: TEST SPREADSHEET CONNECTION
   Run this function manually from Apps Script.
========================================================= */

function testSpreadsheetConnection() {

  const spreadsheet = SpreadsheetApp.openById(
    APP_CONFIG.SPREADSHEET_ID
  );

  let sheet = spreadsheet.getSheetByName(
    APP_CONFIG.SHEET_NAME
  );

  if (!sheet) {
    sheet = spreadsheet.insertSheet(
      APP_CONFIG.SHEET_NAME
    );
  }

  Logger.log("Spreadsheet: " + spreadsheet.getName());
  Logger.log("Sheet: " + sheet.getName());
  Logger.log("Connection successful.");

}

