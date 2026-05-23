const INFO = [
  { icon: '📧', label: 'Correo',    value: 'soporte@petcore.co'                       },
  { icon: '📞', label: 'Teléfono',  value: '(607) 123 4567'                            },
  { icon: '📍', label: 'Dirección', value: 'Calle 35 # 22-15, Bucaramanga, Santander' },
  { icon: '🕐', label: 'Horario',   value: 'Lunes a Sábado 8:00 am – 6:00 pm'         },
]

export default function ContactoPage() {
  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Contacto</h1>

        {/* Información de contacto */}
        <div className="section-card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-title">¿Necesitas ayuda?</div>
          <p style={{ fontSize: 14, color: 'var(--texto-s)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
            Nuestro equipo de soporte está disponible para atenderte. Puedes escribirnos,
            llamarnos o visitarnos en nuestra sede. Respondemos todas las consultas en
            un máximo de 24 horas hábiles.
          </p>
          <div className="contact-grid">
            {INFO.map(i => (
              <div className="contact-info-item" key={i.label}>
                <div className="ci-icon">{i.icon}</div>
                <div>
                  <div className="ci-label">{i.label}</div>
                  <div className="ci-value">{i.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formulario */}
        <div className="section-card">
          <div className="section-title">Envíanos un mensaje</div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" placeholder="Tu nombre completo" />
            </div>
            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className="form-input" type="email" placeholder="correo@ejemplo.co" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Asunto</label>
            <input className="form-input" placeholder="¿En qué podemos ayudarte?" />
          </div>
          <div className="form-group">
            <label className="form-label">Mensaje</label>
            <textarea
              className="form-input"
              rows={4}
              placeholder="Describe tu consulta o problema..."
              style={{ resize: 'vertical' }}
            />
          </div>
          <button className="btn btn-primary">Enviar mensaje</button>
        </div>

      </div>
    </div>
  )
}
