import { Link } from "react-router-dom";
import { Logo } from "@/components/layout/Logo";

const UPDATED = "25 december 2026";
const EMAIL = "gabriel@offertfabriken.se";
const PROVIDER = "OffertPilot (enskild firma), organisationsnummer 030604-1658, Målaregatan 1, 693 33 Degerfors";

type Section = { title: string; id?: string; text: string[]; list?: string[]; after?: string };

const PRIVACY: Section[] = [
  { title: "Vem ansvarar för uppgifterna", text: [
    `Offertfabriken drivs av ${PROVIDER}. Vi är personuppgiftsansvariga för uppgifter om dig som har ett konto, besöker webbplatsen eller har kontakt med oss.`,
    "När ett företag använder Offertfabriken för sina egna kunder är det företaget som är personuppgiftsansvarigt och vi är personuppgiftsbiträde. Vad som gäller då står under Personuppgiftsbiträdesavtal i användarvillkoren. Är du kund hos ett sådant företag vänder du dig i första hand till företaget.",
  ] },
  { title: "Vilka uppgifter vi behandlar", text: ["Vi behandlar de uppgifter som behövs för att tjänsten ska fungera:"], list: [
    "Konto: namn, e-postadress och lösenord i krypterad form.",
    "Företag: företagsnamn, organisationsnummer, adress, kontaktuppgifter, priser och inställningar.",
    "Företagets kunder: namn, kontaktuppgifter, förfrågningar, meddelanden, offerter, avtal och beställningar.",
    "Betalning: abonnemang och betalstatus. Kortuppgifter hanteras av Stripe och når aldrig oss.",
    "Säkerhet: händelselogg och tekniska uppgifter som skyddar mot intrång och missbruk.",
  ] },
  { title: "Varför vi behandlar uppgifterna", text: ["Vi behandlar uppgifter för att tillhandahålla tjänsten och ge support (avtal), för säkerhet och skydd mot missbruk (berättigat intresse) och för att följa bokföringslagen (rättslig förpliktelse)."] },
  { title: "När vi kontaktar företag", text: ["Vi kan kontakta företag som vi tror har nytta av Offertfabriken. Då använder vi kontaktuppgifter som företaget själv har publicerat, med stöd av vårt berättigade intresse av att marknadsföra tjänsten. Svara ”Nej tack” så hör vi inte av oss igen."] },
  { title: "AI-behandling", text: [
    "När AI-funktionerna används skickas text från förfrågningen eller beställningen, tillsammans med de uppgifter om företagets tjänster som behövs, till Anthropic i USA. Enligt Anthropics villkor används uppgifterna inte för att träna deras modeller om vi inte har gått med på det, och de raderas normalt inom 30 dagar.",
    "AI:n tar bara fram förslag. Den sätter inga egna priser, och en person på företaget godkänner offerter och meddelanden innan de skickas.",
  ] },
  { title: "Leverantörer vi använder", text: ["Vi säljer aldrig uppgifter. Vi delar dem bara med leverantörer som behövs för att driva tjänsten:"], list: [
    "Supabase: databas och inloggning. Databasen finns i Stockholm.",
    "Vercel: drift av webbplatsen.",
    "Anthropic: AI-analys och textförslag. Behandlas i USA.",
    "Resend: utskick av e-post från tjänsten. Lagras i USA.",
    "Stripe: betalning av abonnemang.",
    "Zoho: vår egen e-post.",
  ], after: "När uppgifter förs över till ett land utanför EU/EES sker det med stöd av EU-kommissionens standardavtalsklausuler eller ett beslut om adekvat skyddsnivå, till exempel EU–US Data Privacy Framework." },
  { title: "Hur länge uppgifterna sparas", text: [
    "Uppgifterna sparas så länge företaget har ett konto. En administratör kan när som helst exportera all data, anonymisera en enskild kund eller radera hela företaget under Inställningar. Ber du oss att radera ett konto gör vi det inom 30 dagar.",
    "Offertbelopp kan sparas utan personuppgifter när en kund anonymiseras. Underlag som omfattas av bokföringslagen sparar vi i sju år.",
  ] },
  { title: "Kakor och lokal lagring", text: ["Vi använder inga kakor för spårning eller reklam. Webbläsaren sparar din inloggning och dina val, till exempel mörkt läge, för att tjänsten ska fungera."] },
  { title: "Dina rättigheter", text: ["Du har rätt att få tillgång till dina uppgifter, få dem rättade eller raderade, begränsa behandlingen, flytta uppgifterna och invända mot behandlingen. Du kan också klaga hos Integritetsskyddsmyndigheten (IMY)."] },
  { title: "Kontakt", text: [`Frågor om personuppgifter skickar du till ${EMAIL}.`] },
];

const TERMS: Section[] = [
  { title: "Tjänsten", text: [`Offertfabriken hjälper företag att hantera förfrågningar, ta fram offertutkast, följa upp affärer och ta emot beställningar. Avtalspart är ${PROVIDER}. Tjänsten är till för företag, inte för konsumenter.`] },
  { title: "Ert ansvar för innehållet", text: ["Ni ansvarar för priser, villkor och innehåll i det ni skickar till era kunder. Granska alltid offerter och meddelanden innan ni godkänner dem. Förslag från AI:n kan innehålla fel."] },
  { title: "Provperiod", text: ["Provperioden är 14 dagar, kostar ingenting och kräver inget kort. Den går inte över i ett betalt abonnemang av sig själv."] },
  { title: "Abonnemang och betalning", text: [
    "Abonnemang betalas månadsvis i förskott via Stripe. Priserna anges exklusive moms.",
    "Om vi höjer priset eller ändrar villkoren på ett sätt som påverkar er meddelar vi det via e-post minst 30 dagar i förväg. Ni kan alltid säga upp innan ändringen börjar gälla.",
  ] },
  { title: "Uppsägning", text: ["Ni kan säga upp abonnemanget när som helst under Inställningar. Det gäller sedan till slutet av den månad ni har betalat för. Ni kan exportera er data och radera företaget själva, eller be oss göra det. Då raderar vi uppgifterna inom 30 dagar, utom det som lagen kräver att vi sparar."] },
  { title: "Tillgänglighet", text: ["Vi arbetar för att tjänsten ska vara tillgänglig dygnet runt men garanterar inte avbrottsfri drift. Något särskilt servicenivåavtal (SLA) ingår inte."] },
  { title: "Personuppgiftsbiträdesavtal", id: "personuppgiftsbitrade", text: [
    "När ni lägger in uppgifter om era kunder är ni personuppgiftsansvariga och vi är personuppgiftsbiträde. Det här avsnittet är vårt avtal om den behandlingen enligt artikel 28 i dataskyddsförordningen (GDPR).",
    "Vi lagrar, visar, analyserar och skickar uppgifterna för att tillhandahålla tjänsten, så länge ni har ett konto. Uppgifterna gäller era kunder och deras kontaktpersoner: namn, kontaktuppgifter, förfrågningar, meddelanden, offerter, avtal och beställningar. Lägg inte in känsliga personuppgifter, till exempel om hälsa.",
    "Vi åtar oss att:",
  ], list: [
    "bara behandla uppgifterna enligt era instruktioner, som är dessa villkor och det ni gör i tjänsten, om inte lagen kräver annat, och säga till om vi anser att en instruktion strider mot dataskyddsreglerna",
    "se till att den som har åtkomst till uppgifterna har tystnadsplikt",
    "skydda uppgifterna med lämpliga säkerhetsåtgärder, bland annat krypterad överföring, behörighetsstyrning och åtskild data per företag",
    "hjälpa er att svara på begäranden från registrerade och att uppfylla era skyldigheter enligt artikel 32–36",
    "meddela er utan onödigt dröjsmål om vi upptäcker en personuppgiftsincident",
    "radera eller lämna tillbaka uppgifterna när avtalet upphör, enligt avsnittet Uppsägning",
    "ge er den information som behövs för att visa att reglerna följs och medverka vid granskningar",
  ], after: "Ni godkänner att vi anlitar leverantörerna i integritetspolicyn som underbiträden, även när det innebär överföring utanför EU/EES. De ska uppfylla motsvarande krav på dataskydd och vi ansvarar för deras behandling. Vi meddelar er minst 30 dagar innan vi lägger till eller byter underbiträde, så att ni kan invända." },
  { title: "Tillämplig lag", text: ["Svensk lag gäller. Tvister avgörs av allmän domstol i Sverige."] },
  { title: "Kontakt", text: [`Frågor om villkoren skickar du till ${EMAIL}.`] },
];

/** Gör e-postadressen klickbar i löptexten. */
function Text({ children }: { children: string }) {
  const [before, after] = children.split(EMAIL);
  if (after === undefined) return <>{children}</>;
  return <>{before}<a href={`mailto:${EMAIL}`} className="text-foreground underline underline-offset-4">{EMAIL}</a>{after}</>;
}

export default function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const sections = kind === "privacy" ? PRIVACY : TERMS;
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6"><Link to="/"><Logo /></Link><Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Till startsidan</Link></header>
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-4xl font-semibold tracking-tight">{kind === "privacy" ? "Integritetspolicy" : "Användarvillkor"}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Senast uppdaterad {UPDATED}. Läs även {kind === "privacy" ? <Link to="/villkor" className="text-foreground underline underline-offset-4">användarvillkoren</Link> : <Link to="/integritet" className="text-foreground underline underline-offset-4">integritetspolicyn</Link>}.</p>
        <div className="mt-12 space-y-10">
          {sections.map((s) => (
            <section key={s.title} id={s.id} className="space-y-3 leading-relaxed text-muted-foreground">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">{s.title}</h2>
              {s.text.map((p) => <p key={p}><Text>{p}</Text></p>)}
              {s.list && <ul className="list-disc space-y-1.5 pl-5">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
              {s.after && <p>{s.after}</p>}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
