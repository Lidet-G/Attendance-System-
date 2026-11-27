# Backend patches for `Attendance-Tracker`

The frontend works against the backend **as it is today**. These patches fix real defects found while
reading the code. Apply them whenever you like; the frontend adapters accept both the old and the new behavior.

Priority: **1-4 are the ones you asked for**, 5-9 are strongly recommended.

---

## 1. Enable CORS (`server.js`)

`cors` is in `dependencies` but never used, so a browser app on another origin is blocked.
(In development the Vite proxy hides this; production needs it.)

```js
import cors from 'cors';

// before the routes
app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
}));
app.use(express.json());
```

`.env`: `CLIENT_ORIGIN=https://your-frontend.example`

---

## 2. Temporary overrides are deleted on every schedule list (`utils/scheduleHelper.js`)

`override.endDate >= currentDate` compares a `Date` to a `'YYYY-MM-DD'` string. That is always `false`,
so `filterExpiredOverrides` treats every override as expired and `GET /api/schedules/records` saves the
schedule with **all overrides removed**.

```js
const toDateKey = (d) => new Date(d).toISOString().split('T')[0];

const filterExpiredOverrides = (schedule) => {
    const today = toDateKey(new Date());
    const originalLength = schedule.temporaryOverrides.length;

    schedule.temporaryOverrides = schedule.temporaryOverrides.filter(
        (override) => toDateKey(override.endDate) >= today
    );

    return schedule.temporaryOverrides.length !== originalLength;
};
```

Better still: do not write on a GET. Drop the `await schedule.save()` loop in `getAllSchedules`
and just hide expired overrides in the response (or purge with a scheduled job).

---

## 3. File name casing (`models/User.js`)

Five files import `../models/user.js` but the file is `User.js`. This works on Windows/macOS and crashes
on Linux hosting with `ERR_MODULE_NOT_FOUND`.

Pick one:

```bash
# Option A: rename the file (two steps so Git notices on case-insensitive systems)
git mv models/User.js models/user.tmp
git mv models/user.tmp models/user.js
```

or

```bash
# Option B: fix the imports (authMiddleware.js, authController.js, adminController.js,
# ethDateHelper.js, seedAdmin.js)
sed -i "s#../models/user.js#../models/User.js#" middleware/authMiddleware.js \
  controller/authController.js controller/adminController.js utils/ethDateHelper.js utils/seedAdmin.js
```

---

## 4. Protect the unprotected routes (`route/attendanceRoute.js`, `route/scheduleRoute.js`)

`DELETE /api/attendance/delete/:studentId` currently has **no authentication**: anyone who can reach
the server can delete attendance. The two attendance reads are public too.

```js
router.get('/records',               protect, adminOnly, fetchAttendance);
router.get('/student/:studentId',    protect, ownerOrAdmin, getStudentAttendance);
router.delete('/delete/:studentId',  protect, adminOnly, deleteAttendance);
```

`middleware/authMiddleware.js`:

```js
const ownerOrAdmin = (req, res, next) => {
    const requested = decodeURIComponent(req.params.studentId);
    if (req.user.role === 'admin' || req.user.studentId === requested) return next();
    return res.status(403).json({ message: 'Access denied: you can only view your own attendance' });
};
export { protect, adminOnly, ownerOrAdmin };
```

Schedules: students need to read them, so use `protect` (not `adminOnly`) on the two `GET` schedule routes.

The frontend already sends `Authorization: Bearer <token>` on every request, so no frontend change is needed.

---

## 5. Add a JSON error handler (`middleware/errorHandler.js` is empty)

Controllers call `next(error)`, but nothing handles it, so Express answers with an HTML page.

```js
const errorHandler = (err, req, res, next) => {
    const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
    res.status(status).json({ success: false, message: err.message || 'Internal server error' });
};
export { errorHandler };
```

```js
// server.js, after the routes
import { errorHandler } from './middleware/errorHandler.js';
app.use(errorHandler);
```

---

## 6. Check-in ignores the `status` the validator requires (`controller/attendanceController.js`)

`POST /api/attendance` demands `status` but computes `present`/`late` itself. There is also **no way to
create an `absent` or `excused` record** (only PATCH edits an existing one). Suggested: add a separate
admin endpoint for manual marks, and stop requiring `status` on check-in.

```js
// route
router.post('/mark', protect, adminOnly, markAttendanceRules, validate, markAttendance);
```

`markAttendance` upserts `{ studentId, className, date, status }` for `absent`/`excused`.

---

## 7. `endTime` is never enforced (`controller/attendanceController.js`)

After the late threshold every check-in counts as `late` forever; the "window closed" branch is unreachable.

```js
if (currentTime < startMinutes) { /* not started */ }
else if (currentTime > endMinutes) { /* 400: attendance window is closed */ }
else if (currentTime <= lateMinutes) attendanceStatus = 'present';
else attendanceStatus = 'late';
```

---

## 8. One record per student per day, across all classes (`models/attendance.js`)

The unique index is `{ studentId, date }`, but the duplicate check uses `{ studentId, className, date }`.
A student checked into a second class on the same day passes the check and then fails on save with a raw
`E11000` 500. Decide which you want:

```js
// One record per student, per class, per day:
attendanceSchema.index({ studentId: 1, className: 1, date: 1 }, { unique: true });
```

(then `updateAttendance` / `deleteAttendance` also need `className` to identify a record.)

---

## 9. Smaller fixes

- **Run the server in Addis time.** Check-in compares `getHours()` (server local time) with schedule times but
  stamps the day in UTC. Set `TZ=Africa/Addis_Ababa` in the environment.
- **Validate time strings** (`HH:MM`, 24-hour) and `startTime <= lateThreshold <= endTime` in
  `createOrUpdateSchedule` and `addTemporarySchedule`; return 400, not 500, for validation errors.
- **Fix response typos:** `messsage` (adminController 400), `sucess` (getScheduleByClass), `success: 'true'`
  string (getAllStudents).
- **Use 404 for "schedule not found"** (currently 400) and return `200 []` for empty attendance lists
  (currently 404). The frontend handles both.
- **Confirm the student exists** before creating an attendance record.
- **Move `express` and `mongoose` to `dependencies`** (they are in `devDependencies`; production installs skip them).
