import { team } from '../data';

const TeamPage = () => {
    return (
        <section id="team" className="section">
            <div className="container">
                <h2 className="section-title text-center">Nuestro <span className="gold-text">Equipo</span></h2>
                <p className="section-subtitle text-center">Artistas dedicados a tu belleza.</p>

                <div className="team-grid">
                    {team.map((member) => (
                        <div key={member.id} className={`team-card scroll-reveal ${member.delay || ''}`}>
                            <div className="team-image">
                                <img src={member.image} alt={`${member.name} - ${member.role}`} />
                                <div className="team-overlay">
                                    <div className="social-links">
                                        <a href="#"><i className="fa-brands fa-instagram"></i></a>
                                    </div>
                                </div>
                            </div>
                            <div className="team-info">
                                <h3>{member.name}</h3>
                                <p className="role">{member.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TeamPage;
