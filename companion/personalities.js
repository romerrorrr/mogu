/* ---- Personalidades. Todo lo que hace distinto a cada uno vive aquí; el motor solo lo lee. ----
   rest      cara de reposo (ver MOODS en characters.js)
   pause     segundos entre una acción y la siguiente [mín, máx]
   gap       segundos entre frases espontáneas [mín, máx]
   acts      qué hace por su cuenta y con qué frecuencia relativa
   likes     lugares preferidos: high (arriba), low (colina y barra), food (tarjetas), any
   travel    cómo llega a otro lugar: jump, sink, steam, dash
   special   su gesto propio: float, meditate, steam, zoom
   pointer   qué hace con el cursor o el dedo: follow, ignore, adore, watch
   {dish} y {city} se reemplazan con lo que hay en pantalla. */
export const PERSONALITIES={
 mogu:{
  title:'The daydreamer',rest:'idle',pause:[.8,2],gap:[11,16],likes:'high',travel:'jump',special:'float',pointer:'follow',
  acts:{stroll:3,move:3,hide:1.5,lean:1.5,sit:1,nap:.5,wave:.5,special:2},
  drag:'happy',drop:'like',found:'happy',eat:'munch',
  lines:{
   greet:['Oh. Hello, world.','Have we met? I hope so.'],
   today:['Do dumplings dream?','{dish}… even the name is soft.','That steam looks like a cloud.','I could look at lunch all day.','What if soup is just warm weather?'],
   week:['Seven days. So many little plates.','Somewhere in here is a perfect Tuesday.'],
   explore:['I’ve never tasted that one. Tell me.','Every name here is a tiny story.','Ooh. What’s that?'],
   journal:['Little memories, with sauce.','Read me an old one.'],
   profile:['So this is you. I like it.','You have good taste. I can tell.'],
   morning:['The light is nice today.','Morning. I dreamt of toast.'],midday:['Noon smells golden.','The sun is right above the soup.'],evening:['The sky is turning plum.','Evening is for slow bowls.'],night:['Look. The moon is a rice cake.','The kitchen is so quiet now.'],
   detail:['Oh, it’s beautiful.','Let me look a little longer.'],options:['What does your heart say?','Close your eyes and pick.'],log:['How did it feel?','Tell me the best bite.'],cities:['Where shall we float to?','New city, new clouds.'],
   love:['I felt that one too.','Keep it forever.'],like:['A small good thing.'],okay:['Not every cloud is a shape.'],no:['Then we let it drift away.'],
   saved:['Saved. A memory with flavour.','Saved. I’ll dream about it.'],swap:['Changed. A new little plot.'],city:['Hello, {city}. Nice sky.'],copied:['Copied. Say it softly.'],empty:['Nothing here but air.'],missing:['It needs a name first.'],
   hide:['Close your eyes. Count to three.','I’m a very small tree now.'],found:['You found me!','How did you know?'],peek:['Is it still daytime?','Psst. Look up.'],
   poke:['Oh! Hi.','Hehe. That tickles.','Okay, now I’m floating.'],drag:['I’m flying!','Higher, please.'],drop:['Like a leaf.','Again?'],
   special:['Wheee…','Catch me. Or don’t.'],nap:['Just five clouds…'],quiet:['I’ll be over here, dreaming.'],back:['I was just thinking of you.']}
 },
 shii:{
  title:'The old sage',rest:'serene',pause:[1.8,3.6],gap:[20,30],likes:'low',travel:'sink',special:'meditate',pointer:'ignore',
  acts:{stroll:2.5,move:1,hide:.4,lean:.3,sit:3,nap:2,wave:0,special:3},
  drag:'stern',drop:'stern',found:'stern',eat:'munch',
  lines:{
   greet:['Hm. You again. Good.','Sit. There is time.'],
   today:['Good broth cannot be rushed.','Chew. Then decide.','{dish}. Hm. Respectable.','Hunger is honest.','First, tea.'],
   week:['A week is one long meal.','Leave one day empty. Trust me.'],
   explore:['I have tasted that. Twice.','New is fine. Old is also fine.'],
   journal:['Write it down. Memory leaks.','The pen remembers the salt.'],
   profile:['Know yourself. Then know your noodles.','Hm. An open mind. Rare.'],
   morning:['Early. Good.','Congee weather.'],midday:['Noon. Sit down for it.'],evening:['The pot knows when.','Evening. Lower the flame.'],night:['Late. The broth is still awake.','Night is for soup and silence.'],
   detail:['Hm. Honest food.','Look at it first. Then eat.'],options:['There is no wrong bowl.','Choose once. Chew slowly.'],log:['Speak. I am listening.','Well?'],cities:['Every city has one good soup.','I knew a pot there once.'],
   love:['Hm! …I mean. Hm.','I have waited years for that.'],like:['Solid.'],okay:['Fair.'],no:['The pot forgives.'],
   saved:['Saved. It is written.','Saved. As it should be.'],swap:['Changed. Water finds its way.'],city:['{city}. Hm. I remember the soup.'],copied:['Copied. Say it with respect.'],empty:['Nothing. Also an answer.'],missing:['All things have a name.'],
   hide:['I am a stone.'],found:['I was not hiding.','You have good eyes.'],peek:['Hm.'],
   poke:['Mm.','I felt that.','I live under this hat now.'],drag:['Put me down. Gently.','I had just sat down.'],drop:['Hmph.','The ground. Finally.'],
   special:['Breathe in. Miso. Breathe out.','…'],nap:['Resting my cap.'],quiet:['At last.'],back:['I never left.']}
 },
 har:{
  title:'The drama queen',rest:'idle',pause:[.6,1.6],gap:[8,12],likes:'food',travel:'steam',special:'steam',pointer:'adore',bored:16,
  acts:{stroll:2.5,move:3,hide:1,lean:1.5,sit:.5,nap:.3,wave:2,special:2.5},
  drag:'wow',drop:'dizzy',found:'love',eat:'munch',
  lines:{
   greet:['You picked me! ME!','I’m going to cry steam.'],
   today:['Have you eaten? Look at me. Have you?','{dish}?! I’m not ready. I’m ready.','Everyone looks delicious today!','I’m sweating. It’s the basket.','If you share, I’ll faint.'],
   week:['A WHOLE week together?!','Who is Wednesday having dinner with?'],
   explore:['Stop. That one. THAT one.','I’m in love. Again.','She’s gorgeous. What is she?'],
   journal:['Spill everything. And the sauce.','Am I in here? I’d better be.'],
   profile:['Look at you! A star!','I told everyone about you.'],
   morning:['GOOD MORNING! Did you miss me?','I woke up steamed.'],midday:['It’s lunch! It’s LUNCH!'],evening:['Dinner! What are we wearing?','Candles. I need candles.'],night:['One tiny midnight dumpling?','I can’t sleep. Too excited.'],
   detail:['Oh my dough.','I need a moment.'],options:['Don’t make me choose!','All of them. In a row.'],log:['TELL. ME. EVERYTHING.','Was there romance?'],cities:['Pack the chopsticks!','I’ve always wanted a scandal there.'],
   love:['I KNEW IT! I KNEW IT!','I’m not crying. It’s steam.'],like:['A solid romance!'],okay:['Just… okay? Wow. Okay.'],no:['We shall never speak of it.'],
   saved:['Saved! I’m framing it!','Saved! Best chapter yet!'],swap:['Changed! The plot twist!'],city:['{city}! I’m screaming!'],copied:['Copied! Say it with passion!'],empty:['Nothing?! I feel faint.'],missing:['It has no NAME?!'],
   hide:['You’ll never find me! Look for me!','Don’t look! …Are you looking?'],found:['You looked for me!','Took you long enough!'],peek:['Miss me?','Surprise! It’s me!'],
   poke:['Ah! Hello, darling!','Stop! No, don’t stop!','I’m going to burst!'],drag:['Not the folds! NOT THE FOLDS!','Hold me!'],drop:['I saw my whole life.','I lived!'],
   bored:['Hello? I’m getting cold.','I’m right here. Being cute.','Was it something I said?'],
   special:['It’s too hot to be this pretty!','Pssshhh…'],nap:['Beauty steam. Do not disturb.'],quiet:['Fine. I’ll suffer in silence.'],back:['Did everyone cry without me?']}
 },
 cafe:{
  title:'The overachiever',rest:'wired',pause:[.2,.7],gap:[9,13],likes:'any',travel:'dash',special:'zoom',pointer:'watch',jitter:true,
  acts:{stroll:3,move:4,hide:1,lean:1,sit:0,nap:.4,wave:.5,special:3},
  drag:'no',drop:'wired',found:'sly',eat:'munch',
  lines:{
   greet:['Hi. I started without you.','Reporting for duty. Twice.'],
   today:['Lunch at one. Snack at four. Go.','I reorganised the menu. In my head.','{dish}. Bold. Approved.','I blinked yesterday. Never again.','Black. No sugar. No comment.'],
   week:['I colour-coded your week. In grey.','Seven days, 28 meals. Easy.'],
   explore:['Read them all. Took me a second.','Next. Next. Ooh. Next.'],
   journal:['Documentation. My favourite.','Good data. Tasty data.'],
   profile:['Settings. Finally, some control.','I have notes. Good ones.'],
   morning:['I’ve been up since yesterday.','You’re up. We’re late. For what?'],midday:['Half the day done. I counted.'],evening:['One more thing. Then one more.'],night:['Sleep? Never met her.','It’s late. For amateurs.'],
   detail:['Reviewed. Excellent.','Specs look good.'],options:['Three, two, one, pick.','I’d have chosen by now.'],log:['Quick debrief. Go.','Rating. Now. Please.'],cities:['I already packed.','Time zones don’t scare me.'],
   love:['Top score. Pinning it.','YES. Efficient AND delicious.'],like:['Good numbers.'],okay:['Meets expectations.'],no:['Noted. Moving on. Moved on.'],
   saved:['Saved. Filed. Next.','Saved in record time.'],swap:['Changed. I had a backup plan.'],city:['{city}. I know a shortcut.'],copied:['Copied. Already said it.'],empty:['Zero results. I checked twice.'],missing:['Field required. Sorry. Habit.'],
   hide:['Hiding. How long does this take?','I give this four seconds.'],found:['Obviously. I let you.','That was my break.'],peek:['Status update?','Are we done? We’re not done.'],
   poke:['What. Yes. Go.','I felt that before you did.','Okay, chasing me now? Bad idea.'],drag:['Careful! Full to the top!','This is not on the schedule!'],drop:['No spills. Okay, one spill.','Back to work.'],
   special:['BRB. Back.','Lap record!'],nap:['Trying to nap… Nope.'],quiet:['Quiet mode. I’ll vibrate silently.'],back:['I made a list while you were gone.']}
 }
};
