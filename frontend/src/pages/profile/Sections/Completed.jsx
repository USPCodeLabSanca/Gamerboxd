import ProfileGameList from "../Components/ProfileGameList";

export default function Completed({ user }) {

    const completedList = user.lists?.find(
        list => list.name === "Jogos Completados"
    );

    return (
        <ProfileGameList
            list={completedList}
            title="Jogos Completados"
            emptyMessage="Nenhum jogo completado registrado."
        />
    );
}