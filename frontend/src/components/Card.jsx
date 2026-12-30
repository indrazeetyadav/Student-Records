function Card({ title, value, icon: Icon }) {
    return (
        <div className="card">
            <div className="card-header">
                <h3>{title}</h3>

                {Icon && <Icon size={21} strokeWidth={1.6} />}
            </div>

            <h2>{value}</h2>
        </div>
    );
}

export default Card;