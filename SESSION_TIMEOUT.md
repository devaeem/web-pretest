# Session Timeout System

## ภาพรวม

ระบบ Session Timeout ถูกออกแบบมาเพื่อจัดการการหมดอายุของ session และ logout อัตโนมัติเมื่อผู้ใช้ไม่ได้ใช้งานระบบเป็นเวลานาน

## ฟีเจอร์หลัก

### 1. Automatic Session Timeout

- Session จะหมดอายุหลังจาก 24 ชั่วโมง (สามารถปรับได้)
- ระบบจะแสดง warning 5 นาทีก่อน session หมดอายุ
- ผู้ใช้สามารถเลือกที่จะ stay logged in หรือ logout ได้

### 2. User Activity Detection

- ระบบจะตรวจจับการใช้งานของผู้ใช้ (mouse, keyboard, scroll, touch)
- Timeout จะถูกรีเซ็ตเมื่อมีการใช้งานใหม่
- ป้องกันการ logout ขณะที่ผู้ใช้กำลังใช้งาน

### 3. Middleware Protection

- Middleware จะตรวจสอบ JWT token expiration
- Redirect ไปหน้า login เมื่อ token หมดอายุ
- ป้องกันการเข้าถึง protected routes โดยไม่ได้รับอนุญาต

### 4. Session Status Display

- แสดงเวลาที่เหลือของ session
- Progress bar แสดงความคืบหน้าของ session
- ซ่อนในหน้าจอขนาดเล็กเพื่อประหยัดพื้นที่

## การใช้งาน

### 1. การตั้งค่า Session Timeout

```typescript
// ใน app/api/auth/[...nextauth]/options.ts
export const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24, // 24 hours
  },
  jwt: {
    maxAge: 60 * 60 * 24, // 24 hours
  },
  // ... other options
};
```

### 2. การใช้ SessionTimeout Component

```typescript
// ใน layout หรือ page
import { SessionTimeout } from "@/components/custom/session-timeout";

<SessionTimeout
  timeoutMinutes={24 * 60} // 24 hours
  warningMinutes={5} // 5 minutes warning
/>;
```

### 3. การใช้ useSessionTimeout Hook

```typescript
import { useSessionTimeout } from "@/hooks/use-session-timeout";

const MyComponent = () => {
  useSessionTimeout({
    timeoutMinutes: 24 * 60,
    warningMinutes: 5,
    onWarning: () => {
      // Custom warning behavior
    },
    onTimeout: () => {
      // Custom timeout behavior
    },
  });

  return <div>My Component</div>;
};
```

### 4. การแสดง Session Status

```typescript
import { SessionStatus } from "@/components/custom/session-status";

<SessionStatus timeoutMinutes={24 * 60} showProgress={true} />;
```

## การปรับแต่ง

### เปลี่ยนเวลาหมดอายุ

```typescript
// เปลี่ยนเป็น 12 ชั่วโมง
<SessionTimeout timeoutMinutes={12 * 60} />

// เปลี่ยนเป็น 1 ชั่วโมง
<SessionTimeout timeoutMinutes={60} />
```

### เปลี่ยนเวลาการเตือน

```typescript
// เตือน 10 นาทีก่อนหมดอายุ
<SessionTimeout warningMinutes={10} />
```

### ปรับแต่งการทำงาน

```typescript
useSessionTimeout({
  onWarning: () => {
    // แสดง toast notification แทน confirm dialog
    toast.warning("Session will expire soon");
  },
  onTimeout: () => {
    // แสดง notification ก่อน logout
    toast.error("Session expired");
  },
});
```

## การแก้ไขปัญหา

### ปัญหา: Session ไม่หมดอายุ

1. ตรวจสอบว่าได้ตั้งค่า `maxAge` ใน NextAuth options แล้ว
2. ตรวจสอบว่า middleware ทำงานถูกต้อง
3. ตรวจสอบ environment variables

### ปัญหา: Warning ไม่แสดง

1. ตรวจสอบว่า `warningMinutes` น้อยกว่า `timeoutMinutes`
2. ตรวจสอบ browser console สำหรับ errors
3. ตรวจสอบว่า component ถูก render ใน authenticated state

### ปัญหา: User activity ไม่ reset timeout

1. ตรวจสอบ event listeners ถูกเพิ่มแล้ว
2. ตรวจสอบว่า `resetTimeout` function ทำงานถูกต้อง
3. ตรวจสอบ browser compatibility

## Security Considerations

1. **Token Storage**: JWT tokens ถูกเก็บใน httpOnly cookies
2. **HTTPS Only**: ใช้ HTTPS ใน production
3. **Token Rotation**: ควรพิจารณาใช้ token rotation สำหรับความปลอดภัยสูง
4. **Session Invalidation**: สามารถ invalidate session ได้จาก server side

## Performance Considerations

1. **Event Listeners**: ใช้ passive event listeners สำหรับ performance
2. **Memory Leaks**: ทำความสะอาด timeouts และ event listeners
3. **Bundle Size**: Components ถูก tree-shake ได้
4. **Server-Side**: Middleware ทำงานที่ edge สำหรับ performance ดี
