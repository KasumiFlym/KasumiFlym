/* ==================================================================
   CONSPIRACY DEATHS: the data behind the map's 🕵️ layer.

   Written like an encyclopedia: claims are attributed to the people
   who make them ("theorists claim…"), and each entry says what
   officials actually found. Being accused of something is a fact;
   having done it is a different claim entirely.

   kind:    "proven"     a real conspiracy, established by evidence
            "unsettled"  the theory can't be proven OR disproven
            "fiction"    a death in a story (games, TV, movies)
   fallacy: [name shown, Wikipedia article]   (null = no fallacy needed)
   wiki:    links shown on the pin: [label, Wikipedia article]

   To add one, copy any { … }, entry, paste it, and change the words.
   ================================================================== */

const CONSPIRACY_DEATHS = [

/* ---------------- Plot twist: these were real conspiracies ---------------- */
{ name: "Julius Caesar", year: "44 BC", place: "Theatre of Pompey, Rome", lat: 41.8955, lon: 12.4769, kind: "proven",
  theory: "A group of Roman senators planned to kill him.",
  official: "They did, around 60 of them, on the Ides of March.",
  why: "Nothing to argue about: the conspirators did it in public, in front of the Senate, and then gave speeches about it.",
  fallacy: null, wiki: [["The assassination", "Assassination of Julius Caesar"]] },

{ name: "Abraham Lincoln", year: "1865", place: "Ford's Theatre, Washington, D.C.", lat: 38.8967, lon: -77.0257, kind: "proven",
  theory: "John Wilkes Booth didn't act alone.",
  official: "Correct. His group also attacked the Secretary of State that same night; four conspirators were hanged.",
  why: "Settled by a military trial in 1865. Sometimes the conspiracy is just… the conspiracy.",
  fallacy: null, wiki: [["The assassination", "Assassination of Abraham Lincoln"]] },

{ name: "Archduke Franz Ferdinand", year: "1914", place: "Latin Bridge, Sarajevo", lat: 43.8578, lon: 18.4289, kind: "proven",
  theory: "A secret society was behind it.",
  official: "Yes: the plotters had help from Serbian officers linked to the Black Hand. It helped start World War I.",
  why: "The rare case where the secret society really existed, had a scary name, and got caught.",
  fallacy: null, wiki: [["The assassination", "Assassination of Archduke Franz Ferdinand"], ["The Black Hand", "Black Hand (Serbia)"]] },

{ name: "Grigori Rasputin", year: "1916", place: "Moika Palace, Saint Petersburg", lat: 59.9293, lon: 30.3035, kind: "proven",
  theory: "He survived poison, several gunshots and an icy river, and a British spy fired the last shot.",
  official: "He was killed by Russian nobles led by Prince Felix Yusupov, who later wrote a book about it. The super-human parts and the British spy remain unproven.",
  why: "The murder plot is proven; the legend grew with every retelling, and the main source was the man bragging about doing it.",
  fallacy: ["Embellishment", "Exaggeration"], wiki: [["Rasputin", "Grigori Rasputin"]] },

{ name: "Patrice Lumumba", year: "1961", place: "near Élisabethville (Lubumbashi)", lat: -11.66, lon: 27.48, kind: "proven",
  theory: "Foreign governments wanted Congo's first prime minister dead.",
  official: "He was killed by Katangan forces with Belgian involvement; Belgium acknowledged moral responsibility in 2002, and the CIA had earlier plotted to poison him.",
  why: "Proven by a Belgian parliamentary inquiry. In 2022 Belgium returned his last remaining tooth to his family.",
  fallacy: null, wiki: [["Patrice Lumumba", "Patrice Lumumba"]] },

{ name: "Georgi Markov", year: "1978", place: "Waterloo Bridge, London", lat: 51.5085, lon: -0.1171, kind: "proven",
  theory: "A Bulgarian dissident was assassinated with a poisoned umbrella.",
  official: "A tiny ricin pellet was found in his leg. The killing is widely attributed to Bulgaria's secret service with KGB help, though no one was ever charged.",
  why: "Sounds like the most made-up story on this map, and it's one of the best documented.",
  fallacy: null, wiki: [["Georgi Markov", "Georgi Markov"]] },

{ name: "Alexander Litvinenko", year: "2006", place: "Grosvenor Square, London", lat: 51.5114, lon: -0.152, kind: "proven",
  theory: "A former Russian spy was poisoned on the Kremlin's orders.",
  official: "A 2016 UK public inquiry found he was poisoned with polonium-210 by two Russian agents, in an operation “probably approved” by Vladimir Putin. Russia denies involvement.",
  why: "Polonium left a radioactive trail across London, which is about as close to a signed confession as chemistry gets.",
  fallacy: null, wiki: [["Alexander Litvinenko", "Poisoning of Alexander Litvinenko"]] },

/* ---------------- Forever unsettled ---------------- */
{ name: "Tutankhamun", year: "c. 1323 BC", place: "Valley of the Kings, Egypt", lat: 25.7402, lon: 32.6014, kind: "unsettled",
  theory: "The boy pharaoh was murdered by his advisers.",
  official: "Modern scans point to illness and injury, but his exact cause of death is unknown.",
  why: "Every suspect has been dead for 3,300 years and none of them are returning calls.",
  fallacy: ["Argument from ignorance", "Argument from ignorance"], wiki: [["Tutankhamun", "Tutankhamun"]] },

{ name: "The Princes in the Tower", year: "1483", place: "Tower of London", lat: 51.5081, lon: -0.0759, kind: "unsettled",
  theory: "Richard III had his nephews killed (or Henry VII did, or they escaped).",
  official: "They vanished. Bones found in 1674 have never been DNA-tested.",
  why: "History was written by the winner, so whichever side you pick, you can say the other side wrote the evidence.",
  fallacy: ["Genetic fallacy", "Genetic fallacy"], wiki: [["The Princes", "Princes in the Tower"]] },

{ name: "The Lost Colony of Roanoke", year: "c. 1590", place: "Roanoke Island, North Carolina", lat: 35.9382, lon: -75.7085, kind: "unsettled",
  theory: "The whole colony was wiped out, abducted, or something stranger.",
  official: "When the governor returned, the settlers were gone; the word “CROATOAN” was carved on a post. Most historians think they moved or joined local tribes.",
  why: "One carved word is the original cryptic post: short enough to support any theory you bring to it.",
  fallacy: ["Appeal to mystery", "Argument from ignorance"], wiki: [["Roanoke Colony", "Roanoke Colony"]] },

{ name: "Wolfgang Amadeus Mozart", year: "1791", place: "Vienna", lat: 48.2082, lon: 16.3738, kind: "unsettled",
  theory: "His jealous rival Antonio Salieri poisoned him.",
  official: "He died of an illness; historians have suggested over 100 different causes. Salieri denied it, and there's no evidence.",
  why: "A hit movie (Amadeus) made the rumor famous, and 230 years later nobody can test anything.",
  fallacy: ["Appeal to popularity", "Argumentum ad populum"], wiki: [["Death of Mozart", "Death of Wolfgang Amadeus Mozart"]] },

{ name: "Napoleon Bonaparte", year: "1821", place: "Longwood House, Saint Helena", lat: -15.965, lon: -5.7089, kind: "unsettled",
  theory: "He was slowly poisoned with arsenic, maybe even by his wallpaper.",
  official: "His autopsy found stomach cancer. His hair did contain arsenic, but so did hair from his childhood and his family's, because arsenic was everywhere in that era.",
  why: "“Arsenic in his hair!” sounds damning until you check everyone else's hair from 1821.",
  fallacy: ["Base rate fallacy", "Base rate fallacy"], wiki: [["Napoleon", "Napoleon"]] },

{ name: "Edgar Allan Poe", year: "1849", place: "Baltimore", lat: 39.2904, lon: -76.6122, kind: "unsettled",
  theory: "He was kidnapped and forced to vote again and again in disguise (“cooping”), or murdered, or had rabies…",
  official: "He was found delirious in someone else's clothes and died days later. The cause is unknown and his medical records are lost.",
  why: "The master of mystery stories left behind one final mystery with no last chapter. Honestly, on brand.",
  fallacy: ["Argument from ignorance", "Argument from ignorance"], wiki: [["Death of Poe", "Death of Edgar Allan Poe"]] },

{ name: "President Zachary Taylor", year: "1850", place: "White House, Washington, D.C.", lat: 38.8977, lon: -77.0365, kind: "unsettled",
  theory: "He was poisoned with arsenic by pro-slavery opponents.",
  official: "He fell ill after eating cherries and iced milk on a hot day. When he was exhumed and tested in 1991, no poisoning-level arsenic was found.",
  why: "They literally dug him up and tested him, and some theorists said they just tested for the wrong poison.",
  fallacy: ["Moving the goalposts", "Moving the goalposts"], wiki: [["Zachary Taylor", "Zachary Taylor"]] },

{ name: "Titanic", year: "1912", place: "North Atlantic", lat: 41.7325, lon: -49.9469, kind: "unsettled",
  theory: "The ship that sank was really its twin, the Olympic, swapped and sunk on purpose for insurance money.",
  official: "It hit an iceberg. Divers have photographed the hull number 401, which was Titanic's.",
  why: "Two near-identical ships built side by side means every old photo can be “suspicious” if you squint.",
  fallacy: ["False equivalence", "False equivalence"], wiki: [["Titanic", "Titanic"], ["The theory", "Titanic alternative theories"]] },

{ name: "President Warren G. Harding", year: "1923", place: "Palace Hotel, San Francisco", lat: 37.7881, lon: -122.402, kind: "unsettled",
  theory: "His wife poisoned him (a popular 1930 book claimed this).",
  official: "Doctors said heart failure. His wife declined an autopsy.",
  why: "No autopsy means no evidence either way, and theorists treat the missing evidence as a confession.",
  fallacy: ["Argument from silence", "Argument from silence"], wiki: [["Warren G. Harding", "Warren G. Harding"]] },

{ name: "Amelia Earhart", year: "1937", place: "near Howland Island, Pacific", lat: 0.81, lon: -176.62, kind: "unsettled",
  theory: "She was captured by the Japanese, or became a castaway, or secretly lived on under a new name.",
  official: "Her plane disappeared on the way to Howland Island and was never found.",
  why: "The Pacific Ocean is very big and very wet. You can't disprove a theory about a spot nobody can find.",
  fallacy: ["Evidence of absence", "Evidence of absence"], wiki: [["Amelia Earhart", "Amelia Earhart"]] },

{ name: "The Hindenburg", year: "1937", place: "Lakehurst, New Jersey", lat: 40.0303, lon: -74.3254, kind: "unsettled",
  theory: "The airship was sabotaged.",
  official: "Investigators concluded a static spark ignited leaking hydrogen.",
  why: "Fire destroys the evidence, so the theory can never be checked, and “a spark” feels too small for something so dramatic.",
  fallacy: ["Proportionality bias", "Conspiracy theory"], wiki: [["Hindenburg disaster", "Hindenburg disaster"]] },

{ name: "Glenn Miller", year: "1944", place: "over the English Channel", lat: 50.5, lon: 0.0, kind: "unsettled",
  theory: "The bandleader was killed by friendly bombs, or was secretly a spy, or died somewhere else entirely.",
  official: "His plane went missing over the Channel and was never found.",
  why: "No wreck, no body, no ending, the perfect blank space for any story.",
  fallacy: ["Argument from silence", "Argument from silence"], wiki: [["Glenn Miller", "Glenn Miller"]] },

{ name: "Adolf Hitler", year: "1945", place: "Führerbunker, Berlin", lat: 52.5125, lon: 13.381, kind: "unsettled",
  theory: "He escaped to Argentina and lived for years.",
  official: "He died by suicide in his bunker. A 2018 study of his teeth, kept in Moscow, confirmed the remains were his.",
  why: "Every blurry photo of an old man in South America becomes a “sighting”, and you can't prove a man isn't somewhere.",
  fallacy: ["Proving a negative", "Evidence of absence"], wiki: [["Death of Hitler", "Death of Adolf Hitler"]] },

{ name: "Flight 19 (Bermuda Triangle)", year: "1945", place: "off the coast of Florida", lat: 28.6, lon: -79.2, kind: "unsettled",
  theory: "The Bermuda Triangle swallows planes and ships.",
  official: "The five Navy planes got lost in bad weather and ran out of fuel. The rescue plane likely exploded.",
  why: "Ships and planes vanish everywhere this busy at the same rate; the Triangle just has a better publicist.",
  fallacy: ["Base rate fallacy", "Base rate fallacy"], wiki: [["Flight 19", "Flight 19"], ["Bermuda Triangle", "Bermuda Triangle"]] },

{ name: "Dyatlov Pass incident", year: "1959", place: "Ural Mountains, Russia", lat: 61.755, lon: 59.458, kind: "unsettled",
  theory: "Nine hikers were killed by a yeti, aliens, or a secret weapons test.",
  official: "A 2019–2020 Russian review concluded a slab avalanche forced them out of their tent into deadly cold.",
  why: "“Avalanche” is a boring answer, and boring answers lose every argument on the internet.",
  fallacy: ["Proportionality bias", "Conspiracy theory"], wiki: [["Dyatlov Pass incident", "Dyatlov Pass incident"]] },

{ name: "Dag Hammarskjöld (UN Secretary-General)", year: "1961", place: "near Ndola, Zambia", lat: -12.98, lon: 28.53, kind: "unsettled",
  theory: "His plane was shot down.",
  official: "Still unresolved. UN inquiries say an attack is a plausible explanation that can't be ruled out.",
  why: "One of the few on this list where serious investigators are still working on it, so “we don't know yet” is the honest answer.",
  fallacy: ["Jumping to conclusions", "Jumping to conclusions"], wiki: [["The crash", "1961 Ndola Transair Douglas DC-6 crash"]] },

{ name: "Marilyn Monroe", year: "1962", place: "Brentwood, Los Angeles", lat: 34.0557, lon: -118.4719, kind: "unsettled",
  theory: "She was killed because of what she knew about the Kennedys.",
  official: "Ruled a probable suicide by overdose.",
  why: "Everyone who could answer died decades ago, and “they took the secret to the grave” works for any theory you like.",
  fallacy: ["Burden of proof", "Burden of proof (philosophy)"], wiki: [["Her death", "Death of Marilyn Monroe"]] },

{ name: "John F. Kennedy", year: "1963", place: "Dealey Plaza, Dallas", lat: 32.7788, lon: -96.8084, kind: "unsettled",
  theory: "There was a second shooter on the grassy knoll, sent by the CIA, the Mafia, the Soviets, Cuba, or all of them.",
  official: "The Warren Commission found Lee Harvey Oswald acted alone. A 1979 House committee said there was “probably” a conspiracy, based on acoustic evidence later disputed.",
  why: "Every new batch of released files that reveals nothing is taken as proof of whatever's still being hidden.",
  fallacy: ["Argument from ignorance", "Argument from ignorance"], wiki: [["The assassination", "Assassination of John F. Kennedy"], ["The theories", "John F. Kennedy assassination conspiracy theories"]] },

{ name: "Lee Harvey Oswald", year: "1963", place: "Dallas Police Headquarters", lat: 32.7795, lon: -96.8008, kind: "unsettled",
  theory: "Jack Ruby shot him to keep him quiet.",
  official: "Ruby shot Oswald on live TV two days after the assassination and said he acted on his own.",
  why: "The one person who could settle it is the one person who can't talk, which is extremely convenient for everybody, including the theorists.",
  fallacy: ["Appeal to motive", "Appeal to motive"], wiki: [["Lee Harvey Oswald", "Lee Harvey Oswald"], ["Jack Ruby", "Jack Ruby"]] },

{ name: "Malcolm X", year: "1965", place: "Audubon Ballroom, New York", lat: 40.8384, lon: -73.9404, kind: "unsettled",
  theory: "Government agencies were involved.",
  official: "Three men were convicted. Two were exonerated in 2021 after a review found the FBI and police had withheld evidence.",
  why: "Here the official story really did change, which some will cite as proof that every official story is wrong.",
  fallacy: ["Hasty generalization", "Hasty generalization"], wiki: [["The assassination", "Assassination of Malcolm X"]] },

{ name: "Paul McCartney (“Paul is dead”)", year: "1966", place: "Abbey Road crossing, London", lat: 51.532, lon: -0.1773, kind: "unsettled",
  theory: "Paul died in 1966 and the Beatles replaced him with a lookalike; the clues are hidden in album covers.",
  official: "Paul McCartney is alive and still touring.",
  why: "Every concert he plays is “performed by the replacement”, so him being alive is part of the cover-up. Undefeated logic.",
  fallacy: ["Unfalsifiability", "Falsifiability"], wiki: [["Paul is dead", "Paul is dead"]] },

{ name: "Robert F. Kennedy", year: "1968", place: "Ambassador Hotel, Los Angeles", lat: 34.0597, lon: -118.2981, kind: "unsettled",
  theory: "A second gunman fired too.",
  official: "Sirhan Sirhan was convicted and remains in prison. Researchers still argue about the bullet count and an audio recording.",
  why: "Enhance an old audio tape enough and every pop sounds like a gunshot.",
  fallacy: ["Texas sharpshooter", "Texas sharpshooter fallacy"], wiki: [["The assassination", "Assassination of Robert F. Kennedy"]] },

{ name: "Martin Luther King Jr.", year: "1968", place: "Lorraine Motel, Memphis", lat: 35.1345, lon: -90.0578, kind: "unsettled",
  theory: "The government was behind it, not just James Earl Ray.",
  official: "Ray pleaded guilty, then took it back. A 1999 civil jury found a conspiracy; a 2000 Justice Department review found no reliable evidence of one.",
  why: "Two official bodies reached opposite conclusions, so both sides can quote an “official finding” forever.",
  fallacy: ["Cherry picking", "Cherry picking"], wiki: [["The assassination", "Assassination of Martin Luther King Jr."]] },

{ name: "Jim Morrison", year: "1971", place: "Rue Beautreillis, Paris", lat: 48.853, lon: 2.364, kind: "unsettled",
  theory: "The Doors singer faked his death and walked away from fame.",
  official: "He was found dead in his bathtub; heart failure was recorded. No autopsy was done.",
  why: "No autopsy plus a rock star equals a mystery with unlimited sequels.",
  fallacy: ["Argument from ignorance", "Argument from ignorance"], wiki: [["Jim Morrison", "Jim Morrison"]] },

{ name: "Bruce Lee", year: "1973", place: "Kowloon Tong, Hong Kong", lat: 22.3363, lon: 114.1786, kind: "unsettled",
  theory: "He was poisoned by rival martial artists, killed by gangsters, or struck down by a family curse.",
  official: "Cerebral edema (brain swelling), possibly a reaction to a painkiller.",
  why: "Science can't run a test for “curse”, so the curse theory never loses.",
  fallacy: ["Magical thinking", "Magical thinking"], wiki: [["Bruce Lee", "Bruce Lee"]] },

{ name: "Jimmy Hoffa", year: "1975", place: "Machus Red Fox restaurant, Michigan", lat: 42.5779, lon: -83.2537, kind: "unsettled",
  theory: "The union boss is buried under Giants Stadium (or a pool, or a driveway, or…).",
  official: "He vanished from a restaurant parking lot. He was declared legally dead in 1982; the FBI has dug in many places.",
  why: "Every time the FBI digs and finds nothing, the theory simply moves to a new parking lot.",
  fallacy: ["Ad hoc hypothesis", "Ad hoc hypothesis"], wiki: [["Jimmy Hoffa", "Jimmy Hoffa"]] },

{ name: "Elvis Presley", year: "1977", place: "Graceland, Memphis", lat: 35.0477, lon: -90.026, kind: "unsettled",
  theory: "The King faked his death and is still out there.",
  official: "He died at Graceland of heart problems. He'd be over 90 now.",
  why: "Every man with sideburns in a supermarket is a possible sighting, and you can't prove a man isn't somewhere.",
  fallacy: ["Proving a negative", "Evidence of absence"], wiki: [["Elvis sightings", "Elvis sightings"], ["Elvis Presley", "Elvis Presley"]] },

{ name: "Pope John Paul I", year: "1978", place: "Vatican City", lat: 41.9029, lon: 12.4534, kind: "unsettled",
  theory: "He was murdered after 33 days as pope, to stop him cleaning up the Vatican Bank.",
  official: "A heart attack. No autopsy was performed.",
  why: "A short reign plus no autopsy is a mystery-novel premise, and indeed several novels have used it.",
  fallacy: ["Post hoc", "Post hoc ergo propter hoc"], wiki: [["Pope John Paul I", "Pope John Paul I"]] },

{ name: "Bob Marley", year: "1981", place: "Miami, Florida", lat: 25.79, lon: -80.21, kind: "unsettled",
  theory: "The CIA gave him cancer through a gift of boots with a hidden wire.",
  official: "He died of melanoma (skin cancer) that began under a toenail.",
  why: "You cannot cross-examine a boot.",
  fallacy: ["Post hoc", "Post hoc ergo propter hoc"], wiki: [["Bob Marley", "Bob Marley"]] },

{ name: "Natalie Wood", year: "1981", place: "Catalina Island, California", lat: 33.443, lon: -118.497, kind: "unsettled",
  theory: "Her drowning wasn't an accident.",
  official: "First ruled an accidental drowning; in 2012 the coroner changed it to “drowning and other undetermined factors”. In 2018 the sheriff named her husband Robert Wagner a person of interest. He has denied wrongdoing and has not been charged.",
  why: "A night on a boat, a handful of witnesses, 40-plus years later: the case can reopen forever but has nothing left to close it with.",
  fallacy: ["Argument from silence", "Argument from silence"], wiki: [["Natalie Wood", "Natalie Wood"]] },

{ name: "Andy Kaufman", year: "1984", place: "Cedars-Sinai, Los Angeles", lat: 34.0753, lon: -118.3804, kind: "unsettled",
  theory: "The prankster comedian faked his death as his greatest joke.",
  official: "He died of lung cancer, aged 35.",
  why: "He'd openly talked about faking his death, so his death became the one punchline nobody can check.",
  fallacy: ["Appeal to probability", "Appeal to probability"], wiki: [["Andy Kaufman", "Andy Kaufman"]] },

{ name: "Olof Palme (Swedish prime minister)", year: "1986", place: "Sveavägen, Stockholm", lat: 59.3368, lon: 18.0604, kind: "unsettled",
  theory: "Foreign agents, the police or the arms trade were behind it.",
  official: "Unsolved for 34 years. In 2020 prosecutors named a suspect who had died in 2000, and closed the case.",
  why: "Naming a suspect who can never stand trial closes the file but not the argument.",
  fallacy: ["Argument from ignorance", "Argument from ignorance"], wiki: [["The assassination", "Assassination of Olof Palme"]] },

{ name: "Vince Foster", year: "1993", place: "Fort Marcy Park, Virginia", lat: 38.9358, lon: -77.1267, kind: "unsettled",
  theory: "Theorists placed him on the “Clinton body count”, a long-running internet list that blames the Clintons for dozens of deaths.",
  official: "Five investigations, including one led by independent counsel Ken Starr, ruled his death a suicide. The Clintons have rejected the claims, and no charges were ever brought.",
  why: "The list grows by adding the death of anyone who ever met them; with enough names, a “pattern” appears from pure coincidence.",
  fallacy: ["Texas sharpshooter", "Texas sharpshooter fallacy"], wiki: [["Vince Foster", "Vince Foster"]] },

{ name: "Brandon Lee", year: "1993", place: "Wilmington, North Carolina", lat: 34.2257, lon: -77.9447, kind: "unsettled",
  theory: "The “Lee family curse” struck again, 20 years after his father Bruce Lee.",
  official: "A prop gun accidentally fired a bullet fragment during filming of The Crow.",
  why: "Two tragedies in one family will always look like a pattern to the human brain, even with no link between them.",
  fallacy: ["Clustering illusion", "Clustering illusion"], wiki: [["Brandon Lee", "Brandon Lee"]] },

{ name: "Kurt Cobain", year: "1994", place: "Denny-Blaine, Seattle", lat: 47.6136, lon: -122.2867, kind: "unsettled",
  theory: "He was murdered. Some theorists have accused his widow, Courtney Love.",
  official: "Seattle police ruled it a suicide and reviewed the case again in 2014 with the same result. Love has denied the claims and was never charged.",
  why: "Each review that reaches the same answer gets counted as another layer of the cover-up.",
  fallacy: ["Unfalsifiability", "Falsifiability"], wiki: [["Kurt Cobain", "Kurt Cobain"]] },

{ name: "Tupac Shakur", year: "1996", place: "Las Vegas Strip", lat: 36.1146, lon: -115.1728, kind: "unsettled",
  theory: "He faked his death and is living in Cuba.",
  official: "He was shot and died six days later. In 2023 a man was charged in connection with the killing.",
  why: "He kept releasing new albums after he died (they were recorded before), which is a lot to ask a fan to ignore.",
  fallacy: ["Confirmation bias", "Confirmation bias"], wiki: [["Murder of Tupac Shakur", "Murder of Tupac Shakur"]] },

{ name: "Diana, Princess of Wales", year: "1997", place: "Pont de l'Alma tunnel, Paris", lat: 48.8641, lon: 2.3015, kind: "unsettled",
  theory: "The royal family or MI6 arranged the car crash.",
  official: "A 2008 inquest found an unlawful killing caused by the driver's and pursuing photographers' negligence, and rejected the conspiracy claims.",
  why: "To a theorist, a perfect assassination would look exactly like an accident, so the accident is the proof.",
  fallacy: ["Unfalsifiability", "Falsifiability"], wiki: [["Her death", "Death of Diana, Princess of Wales"], ["The theories", "Death of Diana, Princess of Wales conspiracy theories"]] },

{ name: "The Notorious B.I.G.", year: "1997", place: "Mid-Wilshire, Los Angeles", lat: 34.0716, lon: -118.3612, kind: "unsettled",
  theory: "His killing was connected to Tupac's, and to corrupt police officers.",
  official: "The murder remains officially unsolved.",
  why: "Every new documentary names a different culprit, and none of them has to prove it in court.",
  fallacy: ["Narrative fallacy", "Apophenia"], wiki: [["Murder of the Notorious B.I.G.", "Murder of the Notorious B.I.G."]] },

{ name: "John F. Kennedy Jr. (QAnon)", year: "1999", place: "off Martha's Vineyard", lat: 41.29, lon: -70.95, kind: "unsettled",
  theory: "Some QAnon followers believe he faked his death and will return; in 2021 a crowd gathered in Dallas to wait for him.",
  official: "His small plane crashed into the ocean; investigators blamed the pilot becoming disoriented in haze at night.",
  why: "Every day he doesn't show up just means “the plan” isn't finished yet. The deadline can move forever.",
  fallacy: ["Moving the goalposts", "Moving the goalposts"], wiki: [["JFK Jr.", "John F. Kennedy Jr."], ["QAnon", "QAnon"]] },

{ name: "Stanley Kubrick", year: "1999", place: "Childwickbury, England", lat: 51.7807, lon: -0.3378, kind: "unsettled",
  theory: "The director was killed for secretly confessing, in his last film, that he filmed a fake moon landing.",
  official: "A heart attack in his sleep, aged 70. The moon landings were real.",
  why: "To believe this you first need a second conspiracy to be true; every extra layer makes the whole thing less likely, not more.",
  fallacy: ["Conjunction fallacy", "Conjunction fallacy"], wiki: [["Stanley Kubrick", "Stanley Kubrick"], ["Moon landing theories", "Moon landing conspiracy theories"]] },

{ name: "Avril Lavigne (“Melissa”)", year: "2003", place: "Napanee, Ontario", lat: 44.2487, lon: -76.95, kind: "unsettled",
  theory: "Avril died in 2003 and was replaced by a lookalike named Melissa.",
  official: "Avril Lavigne is alive and has called the rumor ridiculous.",
  why: "If you ask her, that's just Melissa answering. Same undefeated logic as “Paul is dead”.",
  fallacy: ["Special pleading", "Special pleading"], wiki: [["Avril Lavigne", "Avril Lavigne"]] },

{ name: "Yasser Arafat", year: "2004", place: "Percy military hospital, near Paris", lat: 48.8, lon: 2.26, kind: "unsettled",
  theory: "The Palestinian leader was poisoned with polonium.",
  official: "He died after a sudden illness. A Swiss lab said its tests “moderately support” poisoning; French and Russian teams found no evidence of it.",
  why: "Three labs, two answers: everyone gets to quote the lab they like.",
  fallacy: ["Cherry picking", "Cherry picking"], wiki: [["Death of Arafat", "Death of Yasser Arafat"]] },

{ name: "Michael Jackson", year: "2009", place: "Holmby Hills, Los Angeles", lat: 34.0771, lon: -118.4243, kind: "unsettled",
  theory: "He faked his death to escape fame.",
  official: "He died of an overdose of the anesthetic propofol; his doctor was convicted of involuntary manslaughter.",
  why: "Fans who want him alive can read every grainy “sighting” as hope.",
  fallacy: ["Wishful thinking", "Wishful thinking"], wiki: [["Death of Michael Jackson", "Death of Michael Jackson"]] },

{ name: "Seth Rich", year: "2016", place: "Bloomingdale, Washington, D.C.", lat: 38.9157, lon: -77.0135, kind: "unsettled",
  theory: "Theorists claimed the young DNC staffer leaked emails and was killed for it.",
  official: "Police say he was shot in a robbery attempt; the case is unsolved. US investigators found Russian intelligence stole the emails. Fox News retracted its story and settled a lawsuit with his family.",
  why: "Every correction and retraction was taken as proof the truth was being buried, a theory with no exit door.",
  fallacy: ["Appeal to motive", "Appeal to motive"], wiki: [["Murder of Seth Rich", "Murder of Seth Rich"]] },

{ name: "Jeffrey Epstein", year: "2019", place: "Metropolitan Correctional Center, New York", lat: 40.7128, lon: -74.0021, kind: "unsettled",
  theory: "“Epstein didn't kill himself”: powerful people silenced him.",
  official: "The medical examiner ruled it a suicide. The guards on duty were charged with falsifying records, and cameras failed.",
  why: "The one recording that could settle it doesn't exist, and to a theorist, missing evidence is the most convincing evidence of all.",
  fallacy: ["Argument from silence", "Argument from silence"], wiki: [["Death of Jeffrey Epstein", "Death of Jeffrey Epstein"]] },

/* ---------------- Fiction (deaths in stories) ---------------- */
{ name: "FNAF: the Missing Children Incident", year: "1985 (in the story)", place: "Hurricane, Utah (where the FNAF novels are set)", lat: 37.1753, lon: -113.2899, kind: "fiction",
  theory: "Fans, led by MatPat's Game Theory, have spent years working out who did it, which children haunt which animatronics, and the true timeline.",
  official: "The killer is William Afton, but the creator keeps adding games, books and movies that reshuffle the details.",
  why: "You can't disprove a theory about a story that's still being written. The goalposts are moved by the author himself.",
  fallacy: ["Moving the goalposts", "Moving the goalposts"], wiki: [["Five Nights at Freddy's", "Five Nights at Freddy's"], ["MatPat", "Matthew Patrick"]] },

{ name: "FNAF: the Bite of '87", year: "1987 (in the story)", place: "Hurricane, Utah (FNAF universe)", lat: 37.19, lon: -113.27, kind: "fiction",
  theory: "Which animatronic did the biting, and was it actually the Bite of '83?",
  official: "Deliberately left unclear by the games.",
  why: "When a story contradicts itself on purpose, every theory is both right and wrong at the same time.",
  fallacy: ["Equivocation", "Equivocation"], wiki: [["Five Nights at Freddy's", "Five Nights at Freddy's"]] },

{ name: "Pokémon: Ash is in a coma", year: "1997 (in the story)", place: "Kanto region, Japan (closest real place)", lat: 35.45, lon: 139.64, kind: "fiction",
  theory: "Ash was in an accident in the first episode, and the whole anime is his coma dream; that's why he never ages.",
  official: "The show's makers have said it isn't true.",
  why: "Dreams can contain anything, including people telling you it's not a dream.",
  fallacy: ["Unfalsifiability", "Falsifiability"], wiki: [["Ash Ketchum", "Ash Ketchum"]] },

{ name: "Pokémon: Lavender Town syndrome", year: "1996 (urban legend)", place: "Kanto region, Japan (closest real place)", lat: 35.69, lon: 139.76, kind: "fiction",
  theory: "The creepy music in Lavender Town caused a wave of children's deaths in Japan.",
  official: "It's a creepypasta invented online around 2010. No such deaths happened.",
  why: "A story repeated on enough websites starts to look “confirmed”, even when every source copied the first one.",
  fallacy: ["Circular reporting", "Circular reporting"], wiki: [["Lavender Town", "Lavender Town"], ["Creepypasta", "Creepypasta"]] },

{ name: "Finding Nemo: it was all grief", year: "2003 (in the story)", place: "Great Barrier Reef, Australia", lat: -18.29, lon: 147.7, kind: "fiction",
  theory: "Nemo died in the barracuda attack with his mom, and Marlin imagined the whole adventure.",
  official: "Pixar has never confirmed it. It's a fish movie.",
  why: "Under a grief theory, every happy scene is just “denial”, so there's no scene that could ever disprove it.",
  fallacy: ["Begging the question", "Begging the question"], wiki: [["Finding Nemo", "Finding Nemo"]] },

{ name: "Zelda: Link is dead in Majora's Mask", year: "2000 (in the story)", place: "Nintendo HQ, Kyoto (Termina isn't on real maps)", lat: 34.9706, lon: 135.7556, kind: "fiction",
  theory: "Link died at the start, and each area of the game is one of the five stages of grief.",
  official: "Nintendo hasn't confirmed it.",
  why: "Sad areas prove the theory, and happy areas are “acceptance”, which also proves the theory.",
  fallacy: ["Confirmation bias", "Confirmation bias"], wiki: [["Majora's Mask", "The Legend of Zelda: Majora's Mask"]] },

{ name: "The Sopranos: did Tony die?", year: "2007 (in the story)", place: "Holsten's diner, Bloomfield, New Jersey", lat: 40.7999, lon: -74.188, kind: "fiction",
  theory: "The famous cut-to-black ending means Tony was shot.",
  official: "Creator David Chase has given interviews that fans read both ways.",
  why: "The key evidence is literally a black screen. You can't zoom in on nothing.",
  fallacy: ["Argument from silence", "Argument from silence"], wiki: [["The Sopranos ending", "Made in America (The Sopranos)"]] },
];
