// const express = require("express");
// const router = express.Router();
// const bcrypt = require("bcrypt");

// const Student = require("../models/Student");
// const { ensureLoggedIn, requireRole } = require("../middlewares/auth");
// const Transaction = require("../models/Transaction");
// const Attendance = require("../models/Attendance");


// // -----------------------
// // LOGIN PAGE
// // -----------------------
// router.get("/login", (req, res) => {
//   res.render("students/login", { error: null, success: null });
// });

// // LOGIN POST
// router.post("/login", async (req, res) => {
//   const { usn, password } = req.body;

//   try {
//     const student = await Student.findOne({ usn });
//     if (!student) {
//       return res.render("students/login", {
//         error: "Student not found!",
//         success: null
//       });
//     }

//     const correct = await bcrypt.compare(password, student.password);
//     if (!correct) {
//       return res.render("students/login", {
//         error: "Invalid credentials!",
//         success: null
//       });
//     }

//     // Save session
//     req.session.user = {
//       id: student._id,
//       name: student.name,
//       role: "student"
//     };

//     res.redirect("/students/dashboard");

//   } catch (err) {
//     console.log(err);
//     res.render("students/login", {
//       error: "Server error",
//       success: null
//     });
//   }
// });

// // -----------------------
// // STUDENT BALANCE PAGE
// // -----------------------
// router.get("/balance", ensureLoggedIn, requireRole("student"), async (req, res) => {
//   try {
//     const studentId = req.session.user.id;

//     const student = await Student.findById(studentId);
//     const transactions = await Transaction.find({ studentId })
//       .sort({ date: -1 });

//     res.render("students/balance", {
//       studentName: student.name,
//       balance: student.balance,
//       transactions
//     });

//   } catch (err) {
//     console.error(err);
//     res.render("students/balance", {
//       studentName: req.session.user.name,
//       balance: 0,
//       transactions: []
//     });
//   }
// });


// // LOGOUT
// router.get("/logout", (req, res) => {
//   req.session.destroy(() => {
//     res.redirect("/");
//   });
// });

// // -----------------------
// // DASHBOARD
// // -----------------------
// router.get("/dashboard", ensureLoggedIn, requireRole("student"), (req, res) => {
//   res.render("students/dashboard", {
//     studentName: req.session.user.name
//   });
// });

// // -----------------------
// // OTHER PAGES
// // -----------------------
// // router.get("/menu", ensureLoggedIn, requireRole("student"), (req, res) =>
// //   res.render("students/menu")
// // );
// router.get("/menu", ensureLoggedIn, requireRole("student"), (req, res) => {
//   res.render("students/menu", {
//     studentName: req.session.user.name,
//     menuImage: "https://drive.google.com/uc?export=view&id=1KewwnoOoDYHkakjk7FyyIxZ-u3x5PEo_",
//     menuOriginalLink: "https://drive.google.com/file/d/1KewwnoOoDYHkakjk7FyyIxZ-u3x5PEo_/view"
//   });
// });

// router.get("/balance", ensureLoggedIn, requireRole("student"), (req, res) =>
//   res.render("students/balance")
// );

// router.get("/attendance", ensureLoggedIn, requireRole("student"), (req, res) =>
//   res.render("students/attendance")
// );

// router.get("/reports", ensureLoggedIn, requireRole("student"), (req, res) =>
//   res.render("students/reports")
// );

// router.get("/profile", ensureLoggedIn, requireRole("student"), (req, res) =>
//   res.render("students/profile")
// );

// // -----------------------
// // STUDENT ATTENDANCE PAGE
// // -----------------------
// // router.get("/attendance", ensureLoggedIn, requireRole("student"), async (req, res) => {
// //   try {
// //     const studentId = req.session.user.id;

// //     const attendance = await Attendance.find({ studentId })
// //       .sort({ date: -1 });

// //     // Calculate stats
// //     const totalBreakfast = attendance.filter(a => a.mealType === "breakfast").length;
// //     const totalLunch = attendance.filter(a => a.mealType === "lunch").length;
// //     const totalDinner = attendance.filter(a => a.mealType === "dinner").length;

// //     const today = new Date();
// //     const month = today.getMonth();
// //     const year = today.getFullYear();

// //     // Monthly attendance
// //     const monthlyAttendance = attendance.filter(a => {
// //       const d = new Date(a.date);
// //       return d.getMonth() === month && d.getFullYear() === year;
// //     });

// //     res.render("students/attendance", {
// //       studentName: req.session.user.name,
// //       attendance,
// //       totalBreakfast,
// //       totalLunch,
// //       totalDinner,
// //       monthlyAttendanceCount: monthlyAttendance.length
// //     });

// //   } catch (err) {
// //     console.log(err);
// //     res.render("students/attendance", {
// //       studentName: req.session.user.name,
// //       attendance: [],
// //       totalBreakfast: 0,
// //       totalLunch: 0,
// //       totalDinner: 0,
// //       monthlyAttendanceCount: 0
// //     });
// //   }
// // });
// router.get("/attendance", ensureLoggedIn, requireRole("student"), async (req, res) => {
//   try {
//     const studentId = req.session.user.id;

//     const attendance = await Attendance.find({ studentId }).sort({ date: -1 });

//     // Calculate stats
//     const totalBreakfast = attendance.filter(a => a.mealType === "breakfast").length;
//     const totalLunch = attendance.filter(a => a.mealType === "lunch").length;
//     const totalDinner = attendance.filter(a => a.mealType === "dinner").length;

//     // Monthly count
//     const today = new Date();
//     const month = today.getMonth();
//     const year = today.getFullYear();

//     const monthlyAttendanceCount = attendance.filter(a => {
//       const d = new Date(a.date);
//       return d.getMonth() === month && d.getFullYear() === year;
//     }).length;

//     // ✅ FIX: Pass studentName to EJS
//     res.render("students/attendance", {
//       studentName: req.session.user.name,
//       attendance,
//       totalBreakfast,
//       totalLunch,
//       totalDinner,
//       monthlyAttendanceCount
//     });

//   } catch (err) {
//     console.log(err);

//     res.render("students/attendance", {
//       studentName: req.session.user?.name || "Student",
//       attendance: [],
//       totalBreakfast: 0,
//       totalLunch: 0,
//       totalDinner: 0,
//       monthlyAttendanceCount: 0
//     });
//   }
// });


// module.exports = router;
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const Student = require("../models/Student");
const Transaction = require("../models/Transaction");
const Attendance = require("../models/Attendance");
const PDFDocument = require("pdfkit");
const { createBrandedPDF } = require("../utils/pdfHelper");
const { drawTable } = require("../utils/pdfTable");


const { ensureLoggedIn, requireRole } = require("../middlewares/auth");


// -----------------------
// STUDENT LOGIN PAGE
// -----------------------
router.get("/login", (req, res) => {
  res.render("students/login", { error: null, success: null });
});

router.post("/login", async (req, res) => {
  const { usn, password } = req.body;

  try {
    const student = await Student.findOne({ usn });
    if (!student) {
      return res.render("students/login", {
        error: "Student not found!",
        success: null
      });
    }

    const correct = await bcrypt.compare(password, student.password);
    if (!correct) {
      return res.render("students/login", {
        error: "Invalid credentials!",
        success: null
      });
    }

    // Save session
    req.session.user = {
      id: student._id,
      name: student.name,
      role: "student"
    };

    res.redirect("/students/dashboard");

  } catch (err) {
    console.log(err);
    res.render("students/login", {
      error: "Server error",
      success: null
    });
  }
});


// -----------------------
// DASHBOARD
// -----------------------
router.get("/dashboard", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/dashboard", {
    studentName: req.session.user.name
  });
});


// -----------------------
// LOGOUT
// -----------------------
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});



// -----------------------
// STUDENT MENU PAGE
// -----------------------
router.get("/menu", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/menu", {
    studentName: req.session.user.name,
    menuImage: "https://drive.google.com/uc?export=view&id=1KewwnoOoDYHkakjk7FyyIxZ-u3x5PEo_",
    menuOriginalLink: "https://drive.google.com/file/d/1KewwnoOoDYHkakjk7FyyIxZ-u3x5PEo_/view"
  });
});


// -----------------------
// STUDENT BALANCE PAGE
// -----------------------
router.get("/balance", ensureLoggedIn, requireRole("student"), async (req, res) => {
  try {
    const studentId = req.session.user.id;

    const student = await Student.findById(studentId);
    const transactions = await Transaction.find({ studentId }).sort({ date: -1 });

    res.render("students/balance", {
      studentName: student.name,
      balance: student.balance,
      transactions
    });

  } catch (err) {
    console.log(err);

    res.render("students/balance", {
      studentName: req.session.user.name,
      balance: 0,
      transactions: []
    });
  }
});



// -----------------------
// STUDENT ATTENDANCE PAGE
// -----------------------
router.get("/attendance", ensureLoggedIn, requireRole("student"), async (req, res) => {
  try {
    const studentId = req.session.user.id;

    const attendance = await Attendance.find({ studentId }).sort({ date: -1 });

    // Count meals
    const totalBreakfast = attendance.filter(a => a.mealType === "breakfast").length;
    const totalLunch = attendance.filter(a => a.mealType === "lunch").length;
    const totalDinner = attendance.filter(a => a.mealType === "dinner").length;
    const totalSnacks = attendance.filter(a => a.mealType === "snacks").length;  // ⭐ NEW

    // Monthly count
    const today = new Date();
    const month = today.getMonth();
    const year = today.getFullYear();

    const monthlyAttendanceCount = attendance.filter(a => {
      const d = new Date(a.date);
      return d.getMonth() === month && d.getFullYear() === year;
    }).length;

    res.render("students/attendance", {
      studentName: req.session.user.name,
      attendance,
      totalBreakfast,
      totalLunch,
      totalDinner,
      totalSnacks,  // ⭐ NEW
      monthlyAttendanceCount
    });

  } catch (err) {
    console.log(err);

    res.render("students/attendance", {
      studentName: req.session.user?.name || "Student",
      attendance: [],
      totalBreakfast: 0,
      totalLunch: 0,
      totalDinner: 0,
      totalSnacks: 0,  // ⭐ NEW
      monthlyAttendanceCount: 0
    });
  }
});




// -----------------------
// STUDENT REPORTS PAGE
// -----------------------
router.get("/reports", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/reports", {
    studentName: req.session.user.name
  });
});


// -----------------------
// STUDENT PROFILE PAGE
// -----------------------
router.get("/profile", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/profile", {
    studentName: req.session.user.name
  });
});




// -------------------------------------
// MONTHLY ATTENDANCE REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/monthly", ensureLoggedIn, requireRole("student"), async (req, res) => {
  const studentId = req.session.user.id;
  const student = await Student.findById(studentId);
  const attendance = await Attendance.find({ studentId });

  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear();

  const monthly = attendance.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const doc = createBrandedPDF(res, "Monthly Attendance Report");

  doc.fontSize(15).text(`Student Name: ${student.name}`);
  doc.text(`USN: ${student.usn}`);
  doc.text(`Month: ${today.toLocaleString("default", { month: "long" })} ${year}`);
  doc.moveDown();

  doc.fontSize(14).fillColor("#1e7e34").text("Attendance Records:");
  doc.fillColor("black");
  doc.moveDown(0.5);

  if (monthly.length === 0) {
    doc.text("No records found.");
  } else {
    const headers = ["Date", "Meal Type"];
    const rows = monthly.map(a => [
      new Date(a.date).toLocaleDateString(),
      a.mealType.toUpperCase()
    ]);

    drawTable(doc, 50, doc.y, headers, rows);
  }

  addFooter(doc);
  doc.end();
});


// -------------------------------------
// FULL ATTENDANCE REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/full", ensureLoggedIn, requireRole("student"), async (req, res) => {
  const studentId = req.session.user.id;
  const student = await Student.findById(studentId);
  const attendance = await Attendance.find({ studentId });

  const doc = createBrandedPDF(res, "Full Attendance Report");

  doc.fontSize(15).text(`Student Name: ${student.name}`);
  doc.text(`USN: ${student.usn}`);
  doc.text(`Total Records: ${attendance.length}`);
  doc.moveDown();

  doc.fontSize(14).fillColor("#1e7e34").text("Attendance History:");
  doc.fillColor("black");
  doc.moveDown(1);

  if (attendance.length === 0) {
    doc.text("No records found.");
  } else {
    const headers = ["Date", "Meal Type"];
    const rows = attendance.map(a => [
      new Date(a.date).toLocaleDateString(),
      a.mealType.toUpperCase()
    ]);

    drawTable(doc, 50, doc.y, headers, rows);
  }

  addFooter(doc);
  doc.end();
});

// -------------------------------------
// WALLET REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/wallet", ensureLoggedIn, requireRole("student"), async (req, res) => {
  const studentId = req.session.user.id;
  const student = await Student.findById(studentId);
  const transactions = await Transaction.find({ studentId }).sort({ date: -1 });

  const doc = createBrandedPDF(res, "Wallet & Transaction Report");

  doc.fontSize(15).text(`Student Name: ${student.name}`);
  doc.text(`USN: ${student.usn}`);
  doc.text(`Current Balance: ₹${student.balance}`);
  doc.moveDown();

  doc.fontSize(14).fillColor("#1e7e34").text("Transaction History:");
  doc.fillColor("black");
  doc.moveDown(1);

  if (transactions.length === 0) {
    doc.text("No transactions found.");
  } else {
    const headers = ["Date", "Type", "Amount (₹)"];
    const rows = transactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.type.toUpperCase(),
      t.amount
    ]);

    drawTable(doc, 50, doc.y, headers, rows);
  }

  addFooter(doc);
  doc.end();
});

// -------------------------------------
// FOOTER FOR ALL PDFs
// -------------------------------------
function addFooter(doc) {
  doc.moveDown(3);
  doc.fontSize(10).fillColor("gray")
     .text("Generated by Mess Management System • Spartans", { align: "center" });

  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, { align: "center" });
}


module.exports = router;

