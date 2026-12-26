export default function AdminLogin({ login, msg }) {
  return <form onSubmit={login}><h1>Admin login</h1><input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" required /><button>Log in</button><p role="alert">{msg}</p></form>
}
