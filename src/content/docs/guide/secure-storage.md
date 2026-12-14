---
title: "Secure storage"
---

`ui.NewSecureStore` keeps a few secrets in the operating system's secure
storage: Android Keystore with the app's private preferences, the macOS
Keychain, the Windows Credential Manager and the Linux Secret Service. Values
are encrypted at rest and belong to the app; a platform without a secure store
returns an error rather than falling back to plaintext.

```go
secrets := ui.NewSecureStore("com.example.app")

if err := secrets.Set("token", token); err != nil {
	log.Print(err)
}
value, err := secrets.Get("token") // ui.ErrSecureNotFound when unset
secrets.Delete("token")             // a missing key is not an error
```

The service name is usually the app id; `Set`, `Get` and `Delete` need a
non-empty service and key. On the desktop the OS keyring may show its own
unlock prompt the first time the app stores a value.

## Biometrics

`ui.Authenticate` asks for a fingerprint or face confirmation on Android:

```go
if _, err := ui.Authenticate("Unlock the account"); err != nil {
	// the user canceled, or the device has nothing enrolled
}
```

It blocks until the system prompt closes: `true` means the user confirmed,
`false` with no error means they canceled, and `ui.ErrBiometricUnsupported`
means the platform has no prompt or the device has nothing enrolled.
`ui.BiometricsAvailable()` reports whether the platform has a prompt at all;
it is false on the desktop and true on Android even when nothing is enrolled.

The store is encrypted at rest, but its Android key is **not cryptographically
bound** to the prompt yet. Call `Authenticate` first and only read the secret
on success when an app wants a biometric gate; application code running in the
same process can still read the store without one.

## Blocking and threads

`Set`, `Get`, `Delete` and `Authenticate` block while the platform answers.
On Android the activity poll carries the request, so a call can wait for a poll
interval; a biometric prompt can keep it open until the user answers. Keep the
UI painting by running the call in a goroutine and posting the result:

```go
ui.MustByID[*ui.Button](w, "save").OnClick(func(ui.ClickEvent) {
	go func() {
		err := secrets.Set("token", token)
		app.Post(func() { setStatus(err) })
	}()
})
```

## Errors

| Error | Meaning |
|---|---|
| `ui.ErrSecureNotFound` | the key has no stored value |
| `ui.ErrSecureUnsupported` | this platform has no secure store (the web, for example) |
| `ui.ErrBiometricUnsupported` | the platform or the device has no biometric prompt |

The Linux backend needs a running Secret Service provider (GNOME Keyring or
KWallet); without one its calls return the provider's error. The desktop
keychain has its own size limits; a very large secret is not a good keyring
value.
