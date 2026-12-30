import { useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import './App.css'
import ModelConfigurator from './configurator/ModelConfigurator.jsx'

const colors = [
  { name: 'Koralle', value: '#f05b45' },
  { name: 'Kobaltblau', value: '#3158dc' },
  { name: 'Salbei', value: '#8fae8a' },
  { name: 'Sonnengelb', value: '#efc943' },
  { name: 'Schwarz', value: '#282b2a' },
]

const products = [
  {
    id: 'chip',
    number: '01',
    name: 'Einkaufswagen-Chip',
    detail: 'Ein kleiner Alltagshelfer am Schlüsselbund.',
    type: 'chip',
    badge: 'KLEIN & PRAKTISCH',
  },
  {
    id: 'tag',
    number: '02',
    name: 'Namensanhaenger',
    detail: 'Fuer Ranzen, Tasche oder den eigenen Schlüssel.',
    type: 'tag',
    badge: 'MIT WUNSCHNAME',
  },
  {
    id: 'stand',
    number: '03',
    name: 'Handyhalter',
    detail: 'Ein fester Platz fuer dein Handy auf dem Tisch.',
    type: 'stand',
    badge: 'FUER DEINEN TISCH',
  },
  {
    id: 'sign',
    number: '04',
    name: 'Tischaufsteller',
    detail: 'Mit Name, kurzem Text oder freigegebenem QR-Code.',
    type: 'sign',
    badge: 'FUER LOKALE BETRIEBE',
  },
]

function ProductRender({ type, label, color }) {
  const renderStyle = color ? { '--render-color': color } : undefined

  return (
    <div className={`product-render product-render--${type}`} aria-hidden="true">
      {type === 'chip' && <span className="render-chip" style={renderStyle}>LA</span>}
      {type === 'tag' && (
        <span className="render-tag" style={renderStyle}>
          <i />
          <b>{label || 'MILA'}</b>
        </span>
      )}
      {type === 'stand' && (
        <span className="render-stand" style={renderStyle}>
          <i />
          <b />
        </span>
      )}
      {type === 'sign' && (
        <span className="render-sign" style={renderStyle}>
          <b>GUTEN TAG</b>
          <i />
        </span>
      )}
    </div>
  )
}

function App() {
  const [selectedProduct, setSelectedProduct] = useState(products[0].id)
  const [selectedColor, setSelectedColor] = useState(colors[0])
  const [quantity, setQuantity] = useState(1)
  const [personalization, setPersonalization] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const [qrInput, setQrInput] = useState('')
  const [qrUrl, setQrUrl] = useState('')
  const [qrError, setQrError] = useState('')

  const currentProduct = products.find((product) => product.id === selectedProduct) ?? {
    id: 'custom',
    name: 'Eigenes Projekt / Datei',
    type: 'sign',
  }

  function chooseProduct(productId) {
    setSelectedProduct(productId)
    document.getElementById('anfrage')?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const request = [
      'Anfrage an LA-N19 3D-Druck aus Langen',
      '',
      `Produkt: ${currentProduct.name}`,
      `Farbe: ${selectedColor.name}`,
      `Menge: ${quantity}`,
      `Personalisierung: ${personalization || 'Keine Angabe'}`,
      `Name: ${customerName}`,
      `E-Mail: ${customerEmail}`,
      `Nachricht: ${notes || 'Keine weitere Nachricht'}`,
    ].join('\n')

    setDraft(request)
    setStatus('')

    try {
      await navigator.clipboard.writeText(request)
      setStatus('Entwurf kopiert. Er wurde noch nicht versendet.')
    } catch {
      setStatus('Dein Entwurf steht unten bereit. Er wurde noch nicht versendet.')
    }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setStatus('Entwurf erneut kopiert.')
    } catch {
      setStatus('Kopieren nicht moeglich. Markiere den Entwurf und kopiere ihn.')
    }
  }

  function handleQrSubmit(event) {
      event.preventDefault()
      const value = qrInput.trim()
      const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`

      try {
        const url = new URL(normalized)
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Unsupported protocol')
        }
        setQrUrl(url.toString())
        setQrError('')
      } catch {
        setQrError('Bitte eine gültige URL eingeben, zum Beispiel https://la-n19.github.io')
      }
  }

  function downloadQr() {
      const canvas = document.getElementById('qr-code-canvas')
      if (!(canvas instanceof HTMLCanvasElement)) {
        setQrError('QR-Code ist noch nicht bereit.')
        return
      }

      canvas.toBlob((blob) => {
        if (!blob) {
          setQrError('QR-Code konnte nicht als Bild erstellt werden.')
          return
        }
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'la-n19-qr-code.png'
        link.click()
        URL.revokeObjectURL(link.href)
      }, 'image/png')
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#start" aria-label="LA-N19 Startseite">
          <span className="brand-mark">LA</span>
          <span className="brand-copy">
            <strong>LA-N19</strong>
            <small>3D-DRUCK AUS LANGEN</small>
          </span>
        </a>
        <nav className="main-nav" aria-label="Hauptnavigation">
          <a href="#produkte">Produkte</a>
          <a href="#modellkonfigurator">Konfigurator</a>
          <a href="#ablauf">So geht's</a>
          <a href="#qr-generator">QR-Code</a>
          <a href="#anfrage">Auftragsdruck</a>
        </nav>
        <a className="header-cta" href="#anfrage">
          Anfrage starten <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main>
        <section className="hero" id="start">
          <div className="hero-copy">
            <p className="eyebrow"><span /> KLEINE IDEEN. LOKAL GEDRUCKT.</p>
            <h1>Deine Idee.<br /><em>Schicht fuer</em><br />Schicht echt.</h1>
            <p className="hero-lede">
              Personalisierte 3D-Drucke und kleine Auftragsserien. Entworfen und
              gedruckt in Langen, erstmal in PLA.
            </p>
            <div className="hero-actions">
              <a className="button button--lime" href="#produkte">Modelle entdecken <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#anfrage">Eigenes Projekt anfragen <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-meta">
              <span><b>01</b> Lokal aus Langen</span>
              <span><b>02</b> Auf Anfrage gefertigt</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Konzeptansicht eines personalisierten 3D-Drucks">
            <div className="art-topline"><span>STUDIE 001</span><span>PLA / FDM</span></div>
            <div className="art-sun" />
            <div className="hero-object hero-object--tag"><ProductRender type="tag" label={personalization || 'MILA'} /></div>
            <div className="hero-object hero-object--chip"><ProductRender type="chip" /></div>
            <div className="hero-object hero-object--stand"><ProductRender type="stand" /></div>
            <div className="art-caption"><span>OBJEKTE NACH DEINEM WUNSCH</span><span>50° 06' N / LANGEN</span></div>
            <span className="art-note">KONZEPTANSICHT</span>
          </div>
          <div className="hero-edge-note">EIN GUTER DRUCK BEGINNT MIT EINER GUTEN FRAGE.</div>
        </section>

        <section className="intro-strip" aria-label="Angebot">
          <span>PLA zum Start</span><i />
          <span>Einzelstueck bis Kleinserie</span><i />
          <span>Persoenlich in Langen</span>
        </section>

        <section className="products-section section-wrap" id="produkte">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow--dark">AUS DER ERSTEN IDEENWERKSTATT</p>
              <h2>Kleine Dinge.<br /><em>Gute Geschichten.</em></h2>
            </div>
            <p className="section-aside">Das sind erste Modellideen, keine Lagerware. Du waehlst Farbe und Personalisierung; danach klaeren wir Preis und Machbarkeit gemeinsam.</p>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <button
                  className="product-select"
                  type="button"
                  onClick={() => chooseProduct(product.id)}
                  aria-label={`${product.name} fuer eine Anfrage auswaehlen`}
                >
                  <div className={`product-card-art product-card-art--${product.type}`}>
                    <ProductRender type={product.type} label={product.id === 'tag' && personalization ? personalization : undefined} />
                    <span className="concept-label">MODELLIDEE</span>
                    <span className="product-number">{product.number}</span>
                  </div>
                  <div className="product-card-copy">
                    <div className="product-badge">{product.badge}</div>
                    <h3>{product.name}</h3>
                    <p>{product.detail}</p>
                    <span className="product-link">Konfigurieren <b aria-hidden="true">↗</b></span>
                  </div>
                </button>
              </article>
            ))}
          </div>
          <div className="product-footnote"><span className="footnote-mark">i</span> Farbwirkung kann je nach Bildschirm abweichen. PLA ist nicht fuer jede Umgebung oder Anwendung geeignet.</div>
        </section>

        <ModelConfigurator />

        <section className="process-section" id="ablauf">
          <div className="process-inner">
            <div className="process-title">
              <p className="eyebrow">VOM WUNSCH ZUM WERKSTUECK</p>
              <h2>Erst sprechen.<br /><em>Dann drucken.</em></h2>
              <p>Kein anonymer Sofortkauf: Wir pruefen erst, ob deine Idee druckbar ist und was sie kostet.</p>
            </div>
            <ol className="process-steps">
              <li><span>01</span><div><h3>Du beschreibst es</h3><p>Modell, Farbe, Menge und wofuer du es brauchst.</p></div></li>
              <li><span>02</span><div><h3>Wir klaeren Details</h3><p>Du bekommst eine Rueckmeldung zu Machbarkeit, Preis und Zeit.</p></div></li>
              <li><span>03</span><div><h3>Nach Freigabe geht's los</h3><p>Bei Text oder Logo bestaetigst du den Entwurf vor dem Druck.</p></div></li>
            </ol>
          </div>
        </section>

        <section className="qr-section section-wrap" id="qr-generator">
          <div className="qr-intro">
            <p className="eyebrow eyebrow--dark">URL ZUM QR-CODE</p>
            <h2>Link eintippen.<br /><em>Code bekommen.</em></h2>
            <p>Gib eine Website-Adresse ein. Der QR-Code wird direkt in deinem Browser erzeugt und kann als PNG heruntergeladen werden.</p>
          </div>
          <div className="qr-generator">
            <form className="qr-form" onSubmit={handleQrSubmit}>
              <label htmlFor="qr-url">Website-Adresse</label>
              <input
                id="qr-url"
                inputMode="url"
                onChange={(event) => {
                  setQrInput(event.target.value)
                  setQrError('')
                }}
                placeholder="https://la-n19.github.io"
                required
                type="text"
                value={qrInput}
              />
              <button className="button button--dark" type="submit">QR-Code erzeugen <span aria-hidden="true">↗</span></button>
              {qrError && <p className="qr-error" role="alert">{qrError}</p>}
            </form>
            <div className="qr-preview" aria-live="polite">
              {qrUrl ? (
                <>
                  <QRCodeCanvas
                    bgColor="#ffffff"
                    fgColor="#202320"
                    id="qr-code-canvas"
                    level="H"
                    marginSize={2}
                    size={220}
                    value={qrUrl}
                  />
                  <p>{qrUrl}</p>
                  <button className="copy-button" onClick={downloadQr} type="button">PNG herunterladen <span aria-hidden="true">↓</span></button>
                </>
              ) : (
                <div className="qr-placeholder">Dein QR-Code erscheint hier.</div>
              )}
            </div>
          </div>
        </section>

        <section className="request-section section-wrap" id="anfrage">
          <div className="request-intro">
            <p className="eyebrow eyebrow--dark">DEIN PROJEKT, DEIN ENTWURF</p>
            <h2>Was sollen<br /><em>wir drucken?</em></h2>
            <p>Stell eine unverbindliche Anfrage zusammen. Der Entwurf wird auf diesem Geraet vorbereitet und noch nicht an uns gesendet.</p>
            <div className="request-stamp"><span>LANGEN</span><b>PLA</b><span>AUF ANFRAGE</span></div>
          </div>

          <form className="request-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label className="field field--wide">
                <span>Was moechtest du drucken?</span>
                <select value={selectedProduct} onChange={(event) => setSelectedProduct(event.target.value)}>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                  <option value="custom">Eigenes Projekt / Datei</option>
                </select>
              </label>
              <label className="field">
                <span>Menge</span>
                <input type="number" min="1" max="100" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} />
              </label>
            </div>

            <fieldset className="color-field">
              <legend>PLA-Farbe <span>{selectedColor.name}</span></legend>
              <div className="swatches">
                {colors.map((color) => (
                  <button
                    aria-label={color.name}
                    aria-pressed={selectedColor.name === color.name}
                    className={`swatch${selectedColor.name === color.name ? ' is-selected' : ''}`}
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    style={{ '--swatch-color': color.value }}
                    title={color.name}
                    type="button"
                  />
                ))}
              </div>
            </fieldset>

            <div className="form-row">
              <label className="field field--wide">
                <span>Name oder kurzer Text <small>optional</small></span>
                <input maxLength="16" placeholder="z. B. Mila" value={personalization} onChange={(event) => setPersonalization(event.target.value)} />
              </label>
              <label className="field">
                <span>Dein Name</span>
                <input autoComplete="name" required value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>E-Mail-Adresse</span>
              <input autoComplete="email" required type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} />
            </label>
            <label className="field">
              <span>Was sollten wir noch wissen?</span>
              <textarea placeholder="Masse, Einsatz, Wunschtermin oder eine Idee ..." rows="3" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>

            <div className="request-summary">
              <ProductRender
                type={currentProduct.type}
                label={personalization}
                color={selectedColor.value}
              />
              <div><small>DEINE AUSWAHL</small><strong>{currentProduct.name}</strong><span>{quantity} Stk. · {selectedColor.name}</span></div>
              <span className="price-note">Preis auf<br />Anfrage</span>
            </div>

            <button className="button button--dark form-submit" type="submit">Anfrageentwurf erstellen <span aria-hidden="true">↗</span></button>
            <p className="form-privacy">Deine Angaben werden nicht uebertragen. Dieser Prototyp erstellt nur einen Entwurf auf deinem Geraet.</p>
            {status && <p className="form-status" role="status">{status}</p>}
            {draft && (
              <div className="draft-box">
                <label htmlFor="request-draft">Dein Anfrageentwurf</label>
                <textarea id="request-draft" readOnly rows="8" value={draft} />
                <button className="copy-button" onClick={copyDraft} type="button">Entwurf kopieren <span aria-hidden="true">↗</span></button>
              </div>
            )}
          </form>
        </section>

        <section className="closing-band">
          <span>GUTER DRUCK.</span><span>GUTE IDEE.</span><span>GUT VON HIER.</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#start">
          <span className="brand-mark">LA</span>
          <span className="brand-copy"><strong>LA-N19</strong><small>3D-DRUCK AUS LANGEN</small></span>
        </a>
        <span>Ein lokales Projekt im Aufbau · Langen, Hessen</span>
        <a href="#start">Nach oben ↑</a>
      </footer>
    </>
  )
}

export default App
