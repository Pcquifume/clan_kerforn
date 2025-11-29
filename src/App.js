import React, { useState, useEffect } from 'react';
import { RefreshCw, Users, Trophy, Swords, Crown, Gift, Castle } from 'lucide-react';

const API_KEY = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzUxMiIsImtpZCI6IjI4YTMxOGY3LTAwMDAtYTFlYi03ZmExLTJjNzQzM2M2Y2NhNSJ9.eyJpc3MiOiJzdXBlcmNlbGwiLCJhdWQiOiJzdXBlcmNlbGw6Z2FtZWFwaSIsImp0aSI6ImVhNDBmZDRkLWViZjYtNDU2Yy1hOTE2LTkwNjFkZjQwZDdkNiIsImlhdCI6MTc2NDQwNzMxMiwic3ViIjoiZGV2ZWxvcGVyLzc2YTQ1Mjc0LTc3ZTktODAzMy1hOTM5LTFkNWM0ZjM1YTI5MyIsInNjb3BlcyI6WyJjbGFzaCJdLCJsaW1pdHMiOlt7InRpZXIiOiJkZXZlbG9wZXIvc2lsdmVyIiwidHlwZSI6InRocm90dGxpbmcifSx7ImNpZHJzIjpbIjg4LjE4Mi43Ni4xMDAiXSwidHlwZSI6ImNsaWVudCJ9XX0.AjfRZaasSUSLrZ1bbTt--KWF_AsHIWpR-X_IBeM0PiosuYyPz0lPdpBQ-LSEAMjzB7R8i0YX6Qa5TtussiE7-w";
const CLAN_TAG = "#2G8LOY9JL";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchClanData = async () => {
    setLoading(true);
    try {
      const encodedTag = CLAN_TAG.replace("#", "%23");
      const baseUrl = "https://api.clashofclans.com/v1";
      
      // Utiliser un proxy CORS pour contourner les restrictions
      const proxyUrl = "https://corsproxy.io/?";
      
      const [clanRes, warRes, warlogRes, capitalRes] = await Promise.all([
        fetch(`${proxyUrl}${encodeURIComponent(`${baseUrl}/clans/${encodedTag}`)}`, {
          headers: { "Authorization": `Bearer ${API_KEY}` }
        }),
        fetch(`${proxyUrl}${encodeURIComponent(`${baseUrl}/clans/${encodedTag}/currentwar`)}`, {
          headers: { "Authorization": `Bearer ${API_KEY}` }
        }),
        fetch(`${proxyUrl}${encodeURIComponent(`${baseUrl}/clans/${encodedTag}/warlog`)}`, {
          headers: { "Authorization": `Bearer ${API_KEY}` }
        }),
        fetch(`${proxyUrl}${encodeURIComponent(`${baseUrl}/clans/${encodedTag}/capitalraidseasons`)}`, {
          headers: { "Authorization": `Bearer ${API_KEY}` }
        })
      ]);

      const clan = await clanRes.json();
      const war = await warRes.json();
      const warlog = await warlogRes.json();
      const capital = await capitalRes.json();

      const topDonators = [...clan.memberList]
        .sort((a, b) => b.donations - a.donations)
        .slice(0, 5);

      setData({
        clan,
        war: war.state !== "notInWar" ? war : null,
        warlog: warlog.items?.slice(0, 10) || [],
        capital: capital.items?.[0] || null,
        topDonators
      });
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Erreur:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClanData();
    const interval = setInterval(fetchClanData, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center">
        <div className="text-white text-2xl animate-pulse">⚔️ Chargement...</div>
      </div>
    );
  }

  const { clan, war, warlog, capital, topDonators } = data;
  const winRate = clan.warWins / (clan.warWins + clan.warLosses) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-purple-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500"></div>
          <img 
            src={clan.badgeUrls.medium} 
            alt="Badge" 
            className="w-28 h-28 mx-auto mb-4 rounded-full border-4 border-purple-500 shadow-lg animate-bounce"
          />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            🏰 {clan.name}
          </h1>
          <p className="text-purple-600 font-semibold text-xl tracking-wider">{clan.tag}</p>
          <p className="text-gray-600 mt-3 max-w-2xl mx-auto">{clan.description}</p>
          
          <button 
            onClick={fetchClanData}
            className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition flex items-center gap-2 mx-auto"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
          <p className="text-xs text-gray-400 mt-2">
            Dernière mise à jour: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard 
            icon={<Users className="text-purple-600" size={32} />}
            title="Membres"
            value={`${clan.members}/50`}
            subtitle={`${Math.round(clan.members/50*100)}% complet`}
          />
          <StatCard 
            icon={<Crown className="text-purple-600" size={32} />}
            title="Niveau Clan"
            value={clan.clanLevel}
            subtitle={`${clan.clanPoints.toLocaleString()} points`}
          />
          <StatCard 
            icon={<Trophy className="text-purple-600" size={32} />}
            title="Ligue"
            value={clan.warLeague.name.split(' ')[0]}
            subtitle={clan.warLeague.name}
          />
          <StatCard 
            icon={<Swords className="text-purple-600" size={32} />}
            title="Record Guerre"
            value={`${clan.warWins}-${clan.warLosses}`}
            subtitle={`${Math.round(winRate)}% victoires`}
          />
        </div>

        {/* Guerre en cours */}
        {war && (
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Swords className="text-purple-600" />
              Guerre en cours
            </h2>
            <div className="bg-gradient-to-r from-teal-400 to-teal-600 rounded-2xl p-8 text-white">
              <div className="flex justify-around items-center flex-wrap gap-4">
                <div className="text-center flex-1 min-w-[150px]">
                  <div className="text-xl font-semibold mb-2">{clan.name}</div>
                  <div className="text-6xl font-bold mb-2">{war.clan.stars} ⭐</div>
                  <div className="text-lg">{war.clan.destructionPercentage.toFixed(1)}% 💥</div>
                  <div className="text-sm mt-2">{war.clan.attacks}/{war.teamSize * 2} attaques</div>
                </div>
                <div className="text-6xl font-bold">VS</div>
                <div className="text-center flex-1 min-w-[150px]">
                  <div className="text-xl font-semibold mb-2">{war.opponent.name}</div>
                  <div className="text-6xl font-bold mb-2">{war.opponent.stars} ⭐</div>
                  <div className="text-lg">{war.opponent.destructionPercentage.toFixed(1)}% 💥</div>
                  <div className="text-sm mt-2">{war.opponent.attacks}/{war.teamSize * 2} attaques</div>
                </div>
              </div>
              <p className="text-center mt-4 text-lg">
                {war.state === "inWar" ? `🔥 Guerre ${war.teamSize}v${war.teamSize} en cours` : "⏳ Préparation"}
              </p>
            </div>
          </div>
        )}

        {/* Historique */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">📊 Historique</h2>
          <div className="flex flex-wrap gap-3">
            {warlog.map((w, i) => (
              <div
                key={i}
                className={`w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold text-white shadow-lg transform hover:scale-110 transition ${
                  w.result === 'win' ? 'bg-gradient-to-br from-teal-400 to-teal-600' : 'bg-gradient-to-br from-red-400 to-red-600'
                }`}
                title={`${w.clan.stars}⭐ vs ${w.opponent.name}`}
              >
                {w.result === 'win' ? 'W' : 'L'}
              </div>
            ))}
          </div>
        </div>

        {/* Top Donateurs */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <Gift className="text-purple-600" />
            Top Donateurs
          </h2>
          <div className="space-y-3">
            {topDonators.map((player, i) => (
              <PlayerCard key={player.tag} player={player} rank={i + 1} />
            ))}
          </div>
        </div>

        {/* Capitale */}
        {capital && (
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Castle className="text-purple-600" />
              Capitale de Clan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                icon="💰"
                title="Butin Total"
                value={capital.capitalTotalLoot.toLocaleString()}
              />
              <StatCard 
                icon="⚔️"
                title="Attaques"
                value={capital.totalAttacks}
              />
              <StatCard 
                icon="🏚️"
                title="Districts détruits"
                value={capital.enemyDistrictsDestroyed}
              />
              <StatCard 
                icon="🗓️"
                title="Raids complétés"
                value={`${capital.raidsCompleted}/6`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, subtitle }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-t-4 border-purple-500">
    <div className="text-4xl mb-3">{typeof icon === 'string' ? icon : icon}</div>
    <div className="text-sm text-gray-500 uppercase tracking-wide font-semibold">{title}</div>
    <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent my-2">
      {value}
    </div>
    {subtitle && <div className="text-sm text-gray-400">{subtitle}</div>}
  </div>
);

const PlayerCard = ({ player, rank }) => {
  const medals = ['🥇', '🥈', '🥉'];
  const gradients = [
    'from-yellow-400 to-yellow-600',
    'from-gray-300 to-gray-500',
    'from-orange-400 to-orange-600',
    'from-gray-100 to-gray-300'
  ];
  
  return (
    <div className={`bg-gradient-to-r ${gradients[Math.min(rank - 1, 3)]} rounded-xl p-5 flex justify-between items-center text-white shadow-lg hover:scale-105 transition`}>
      <div className="flex items-center gap-4">
        <div className="text-4xl font-bold">
          {rank <= 3 ? medals[rank - 1] : rank}
        </div>
        <div>
          <div className="font-bold text-lg">{player.name}</div>
          <div className="text-sm opacity-90">
            HDV {player.townHallLevel}
            {player.role === 'leader' && <span className="ml-2 bg-yellow-300 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold">Chef</span>}
            {player.role === 'coLeader' && <span className="ml-2 bg-red-300 text-red-900 px-2 py-1 rounded-full text-xs font-bold">Adjoint</span>}
          </div>
        </div>
      </div>
      <div className="text-2xl font-bold">{player.donations.toLocaleString()} 🎁</div>
    </div>
  );
};

export default Dashboard;