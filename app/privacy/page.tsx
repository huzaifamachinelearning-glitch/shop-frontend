export default function PrivacyPage() {
  return (
    <div className="page prose">
      <h1>Privacy Policy</h1>
      <p className="muted">Kamal Textile, last updated: [date likho]</p>

      <h2>Hum kya jaankari lete hain</h2>
      <p>Account banane aur order dene par hum aapka naam, email, phone number aur delivery address lete hain.</p>

      <h2>Jaankari ka istemaal</h2>
      <ul>
        <li>Aapka order process karne aur deliver karne ke liye</li>
        <li>Order ke baare me aapse sampark karne ke liye</li>
        <li>Website ko behtar banane ke liye</li>
      </ul>

      <h2>Jaankari ki suraksha</h2>
      <p>Aapka password hum kabhi seedha save nahi karte, wo encrypted (hashed) form me rakha jata hai. Hum aapki jaankari kisi ko bechte nahi hain.</p>

      <h2>Teesri party</h2>
      <p>Payment (jab chalu hoga) aur delivery ke liye zaroori jaankari payment gateway aur delivery partner ke saath share ho sakti hai.</p>

      <h2>Sampark</h2>
      <p>Koi sawal ho to humse sampark karein: [email] ya [phone].</p>
    </div>
  );
}