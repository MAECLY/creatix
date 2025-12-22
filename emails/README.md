# Email Templates - Creatix YT

Plantillas de email para Supabase Auth.

## Cómo usar

1. Ve a: https://supabase.com/dashboard/project/kysgvkhdfhgufiswmfgs/auth/templates
2. Selecciona el template a editar
3. Copia el **Subject** del comentario HTML al inicio del archivo
4. Copia el **Body** (todo el HTML) al campo correspondiente
5. Guarda los cambios

## Templates

| # | Archivo | Subject | Tipo |
|---|---------|---------|------|
| 1 | `01-confirm-signup.html` | Confirma tu cuenta en Creatix YT | Auth |
| 2 | `02-magic-link.html` | Tu enlace de acceso a Creatix YT | Auth |
| 3 | `03-invite-user.html` | Te han invitado a Creatix YT | Auth |
| 4 | `04-reset-password.html` | Restablece tu contraseña - Creatix YT | Auth |
| 5 | `05-change-email.html` | Confirma tu nuevo email - Creatix YT | Auth |
| 6 | `06-reauthentication.html` | Código de verificación - Creatix YT | Auth |
| 7 | `07-password-changed.html` | Tu contraseña ha sido cambiada - Creatix YT | Notif |
| 8 | `08-email-changed.html` | Tu email ha sido cambiado - Creatix YT | Notif |
| 9 | `09-identity-linked.html` | Nueva cuenta vinculada - Creatix YT | Notif |
| 10 | `10-identity-unlinked.html` | Cuenta desvinculada - Creatix YT | Notif |

## Variables por Template

### Auth Templates (requieren acción)

| Template | Variables |
|----------|-----------|
| Confirm signup | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .SiteURL }}`, `{{ .Data }}` |
| Magic link | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .SiteURL }}` |
| Invite user | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .SiteURL }}`, `{{ .RedirectTo }}` |
| Reset password | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .SiteURL }}` |
| Change email | `{{ .ConfirmationURL }}`, `{{ .NewEmail }}`, `{{ .Email }}`, `{{ .SiteURL }}` |
| Reauthentication | `{{ .Token }}` (6-digit code), `{{ .SiteURL }}` |

### Notification Templates (solo informativas)

| Template | Variables |
|----------|-----------|
| Password changed | `{{ .Email }}` |
| Email changed | `{{ .Email }}`, `{{ .OldEmail }}` |
| Identity linked | `{{ .Email }}`, `{{ .Provider }}` |
| Identity unlinked | `{{ .Email }}`, `{{ .Provider }}` |

## Notas Técnicas

- Estilos inline para compatibilidad con clientes de email
- Layout basado en tablas para Outlook
- Dark theme con gradiente cyan-blue
- Compatible con: Gmail, Outlook, Apple Mail, Yahoo
