// Os jogos do Nono (catálogo do Angelo): nome original, descrição em inglês. Capas em public/games/NN.png;
// o desenho de cada capa fica num quadrado de 320 px a partir de (620, 37).
// Os que dá para jogar de verdade no site, contra o Nono (public/nono/play.html?g=...)
const PLAYABLE = { 'Bazar Real': 'bazar', 'Duelo das Eras': 'duelo', 'Mata Viva': 'mata', 'Coroa do Sul': 'coroa', 'Mensageiro das Estrelas': 'estrelas' };
// [número da capa, nome, descrição]. Os que saíram do app do Nono em 30/12/2026 saíram daqui também.
export const GAMES = [
  [1, 'Eldmere', 'A solo card adventure. You are a student at a school of magic, collecting creatures and facing duels.'],
  [2, 'O Inverno Cruel', 'A fantasy adventure story. The story plays on the TV, and each player controls a hero from the phone.'],
  [3, 'Bazar Real', 'Two merchants fight over the same market. Buy, trade and sell goods at the right time to get richer.'],
  [4, 'Last Light', 'A horror game that runs until dawn. Try to save everyone and survive the villain until daylight comes.'],
  [5, 'Brigada Sanitária', 'Play together to stop epidemics spreading through the cities of Brazil in 1904.'],
  [6, 'Mata Viva', 'Each player grows their own Atlantic Forest, with trees and animals that score more when they combine.'],
  [7, 'Mensageiro das Estrelas', 'Two rival astronomers in 1610 point their telescopes at the sky and race for the greatest discoveries.'],
  [8, 'Coroa do Sul', 'Build castles, win favors at court and rule the regions of a medieval kingdom.'],
  [9, 'Duelo das Eras', 'Cross three ages taking cards and building great wonders. The strongest civilization wins.'],
  [10, 'Noite na Lapa', 'Roll the dice and wander through Lapa in 1938, by tram, taxi and stairway, past bars and samba circles.'],
  [13, 'Rabisco', 'One draws and the other tries to guess what it is, against the clock.'],
  [14, 'Quiz do dia', 'Five questions a day, each on their own phone. At the end, see who got more right.'],
  [15, 'Lugar Certo', 'Seat the passengers in the right places, respecting everyone\'s quirks, so that everybody is happy.'],
  [17, 'Quem sou eu?', 'You get a secret character and have to find out who it is, only by asking questions.'],
  [18, 'Combina?', '"Who is more likely to..." questions. See if you both answer the same.'],
  [19, 'Achou!', 'Any two cards always share one picture. Spot it before the other player does.'],
  [20, 'Proibido!', 'Make the other player guess the word without saying the forbidden words on the card.'],
  [21, 'Linha do Tempo', 'Put events and inventions in order: what came first and what came after?'],
  [22, 'Pistas', 'Guess the movie or series by opening as few clues as possible.'],
  [23, 'Sem Palavras', 'Play the cards together in ascending order, without making plans and without talking.'],
  [27, 'Dossiê', 'A solo police campaign with five cases. Visit the places, read the clues and solve each crime with as few visits as possible.'],
  [29, 'Casarão', 'Two detectives in a mansion find out who did it, with what and in which room.'],
  [30, 'Rota dos Ventos', 'A ship voyage through unknown islands. Each player has a secret goal, and the choices change the story.'],
].map(([n, name, text]) => ({ name, text, img: `./games/${String(n).padStart(2, '0')}.png`, play: PLAYABLE[name] }));
