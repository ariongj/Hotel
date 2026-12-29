const asset = path => path
const instagram = 'https://www.instagram.com/globaleventsks/'
const facebook = 'https://www.facebook.com/p/Global-Hotel-61579776927993/'
const directions = 'https://www.google.com/maps/search/?api=1&query=Global+Events+Prishtina&query_place_id=ChIJmwC1UC2fVBMRYpeJ7cfma5A'
const phones = ['+383 44 817 817', '+383 49 455 865']
const venues = ['garden', 'grand', 'studio']
const spaces = [...venues, 'room']
const slides = ["garden","post1","post4","pool","bed","meeting"]
const slideTours = ["garden","grand","grand","garden","room","studio"]
const highlights = {"garden":"pool","grand":"post4","studio":"meeting","room":"bed"}
const hotelPhotos = ["pillow","suite","bath","bed","facade","lounge"]
const layouts = {
  garden: ['banquet', 'ceremony'],
  grand: ['banquet', 'theatre'],
  studio: ['boardroom', 'classroom'],
  room: ['default']
}
const gallery = [
 ["garden","reel","The garden at golden hour","Kopshti në perëndim"],
 ["post1","DhOHLs3PRuM","A candlelit dinner","Darkë nën dritën e qirinjve"],
 ["post4","De4Vv6vAv_w","The banquet setting","Salla e banketit"],
 ["pool","fb:122160848432992564","The aisle over the water","Shtegu mbi ujë"],
 ["bed","fb:122157285932992564","The guest room","Dhoma e hotelit"],
 ["meeting","fb:122155527092992564","The U-shaped meeting table","Tavolina e takimeve në formë U"],
 ["pillow","fb:122160302522992564","The bedside","Pranë krevatit"],
 ["bath","fb:122158421138992564","The glass-enclosed bathroom","Banja e ndarë me xham"],
 ["courtyard","fb:122160848744992564","Dinner in the courtyard","Darkë në oborr"],
 ["post0","DharD_VvI3S","A private reception","Pritje private"],
 ["facade","fb:122158916732992564","The hotel garden","Kopshti i hotelit"],
 ["post3","DfAUM5tRdND","The garden entrance","Hyrja në kopsht"],
 ["suite","fb:122158609640992564","Entering the guest room","Hyrja në dhomë"],
 ["lounge","fb:122157076556992564","The sitting area","Këndi i pushimit"],
 ["post5","DecK5OwgnMV","The event hall","Salla e eventeve"]
]

const languages = {
 en: {
  city:'Prishtina, Kosovo', home:'Home', spaces:'Event spaces', rooms:'Rooms', gallery:'Gallery', contact:'Contact',
  menu:'Menu', language:'Language', close:'Close', previous:'Previous', next:'Next', skip:'Skip to content',
  enquire:'Enquire now', discover:'Discover spaces', explore:'Explore in 3D', exterior:'Hotel exterior', concept:'Concept view',
  heroLabel:'Global Hotel and Events in Prishtina', heroAlt:'A view of the hotel entrance and garden at sunset',
  eventsLabel:'Global Events', eventHeading:'Our event <em>spaces</em>', grid:'Grid', list:'List',
  hotel:'Global Hotel', stayHeading:'Stay at <em>Global</em>', roomText:'Step inside a guest room with a walnut writing desk, a soft upholstered headboard and a glass-enclosed bathroom. Ask about rooms for your stay or for guests joining your celebration.',
  roomEnquire:'Enquire about a stay', guestroom:'Guest room',
  journal:'The gallery', galleryHeading:'A closer <em>look</em>', post:'View original post', galleryLink:'Follow on Instagram',
  galleryCopy:'Photography by Global Hotel & Events. Select a photograph to see the original post.',
  contactHeading:'Plan your <em>visit</em>', contactCopy:'Call us to arrange a visit, discuss an event or check room availability.',
  directions:'Get directions', call:'Call', back:'Back to top', contactTitle:'Get in <em>touch</em>', reach:'Contact the hotel',
  intro:'Tell us what you have in mind. Our team will confirm availability and pricing directly with you.',
  date:'Preferred date', guests:'Guests', nights:'Nights', interest:'I’m interested in', optional:'Optional', general:'General enquiry',
  copy:'Copy enquiry', copied:'Message copied', sms:'Open in Messages', fallback:'Select the message below to copy it.',
  compose:'Prepare a message', edit:'Edit details', prepared:'Your <em>enquiry</em>', messageInfo:'Send this message by text or copy it to Instagram. Your dates are confirmed only by the hotel.',
  greet:'Hello Global Hotel & Events, could you please share availability and pricing', for:'for', on:'on', people:'guests', stay:'nights',
  studio:'Meeting Room', grand:'Conference Hall', garden:'Event Garden', room:'Guest Room',
  studioCaption:'Workshops, training & meetings', grandCaption:'Conferences & intimate weddings', gardenCaption:'Outdoor weddings & celebrations', roomCaption:'Overnight stays',
  studioText:'Gather around one table for a team meeting or try rows of desks for a training session.',
  grandText:'Compare a presentation layout with round tables set for a small wedding or private celebration.',
  gardenText:'Picture the garden with tables set for dinner or an open aisle between rows of chairs for a ceremony.',
  gardenAlt:'Wedding tables in the courtyard under steel trusses and strings of lights',
  grandAlt:'Round tables with black linens and grey upholstered chairs between illuminated columns',
  studioAlt:'A long white table and slatted walnut wall at a private event',
  roomAlt:'A guest room concept with a double bed, soft lighting and natural wood',
  roomTour:'A sample bedroom arrangement. Please contact us to confirm the room type and furnishings for your stay.',
  gardenTour:'The garden layout and decoration are illustrative. Ask us about outdoor arrangements for your date.',
  banquet:'Banquet', ceremony:'Ceremony', theatre:'Theatre', boardroom:'Boardroom', classroom:'Classroom',
  layout:'Seating layout', tour:'3D tour', view:'View in 3D', choose:'Select a space', model:'3D model', inside:'Inside', photo:'Photo', plan:'Top view', look:'Drag to look around', hint:'Drag to rotate · Scroll or pinch to zoom',
  reset:'Reset view', zoomIn:'Zoom in', zoomOut:'Zoom out', rotate:'Rotate view', modelNote:'Concept model · Dimensions and seating are approximate.',
  loading:'Preparing the room…', unavailable:'3D needs internet and WebGL. Compare seating plans here.', scene:'Interactive architectural model. Use arrow keys to rotate, plus and minus to zoom, or 0 to reset.', 
  renderNote:'Concept image', chooseDate:'Choose today or a future date.'
 },
 sq: {
  city:'Prishtinë, Kosovë', home:'Kryefaqja', spaces:'Sallat', rooms:'Dhomat', gallery:'Galeria', contact:'Kontakti',
  menu:'Menyja', language:'Gjuha', close:'Mbyll', previous:'Prapa', next:'Para', skip:'Kalo te përmbajtja',
  enquire:'Na kontaktoni', discover:'Shih hapësirat', explore:'Eksploro në 3D', exterior:'Hyrja e hotelit', concept:'Vizualizim',
  heroLabel:'Global Hotel dhe Events në Prishtinë', heroAlt:'Pamje e hyrjes dhe kopshtit të hotelit në perëndim të diellit',
  eventsLabel:'Global Events', eventHeading:'Hapësirat <em>tona</em>', grid:'Rrjetë', list:'Listë',
  hotel:'Global Hotel', stayHeading:'Qëndro në <em>Global</em>', roomText:'Eksploro një dhomë me tryezë pune prej arre, krevat me mbështetëse të butë dhe banjë të ndarë me xham. Pyet për qëndrimin tënd ose për dhomat për mysafirët e festës.',
  roomEnquire:'Pyet për qëndrim', guestroom:'Dhomë hoteli',
  journal:'Galeria', galleryHeading:'Nga <em>afër</em>', post:'Shih postimin origjinal', galleryLink:'Na ndiq në Instagram',
  galleryCopy:'Fotografitë nga Global Hotel & Events. Zgjidh një fotografi për të parë postimin origjinal.',
  contactHeading:'Planifiko <em>vizitën</em>', contactCopy:'Na telefono për të planifikuar një vizitë, për të diskutuar një event ose për të pyetur për dhomat e lira.',
  directions:'Udhëzimet', call:'Telefono', back:'Kthehu lart', contactTitle:'Na <em>kontaktoni</em>', reach:'Kontakto hotelin',
  intro:'Na trego çfarë po planifikon. Ekipi ynë do të konfirmojë datat e lira dhe çmimet drejtpërdrejt me ty.',
  date:'Data e preferuar', guests:'Mysafirë', nights:'Net', interest:'Më intereson', optional:'Opsionale', general:'Informacion i përgjithshëm',
  copy:'Kopjo kërkesën', copied:'Mesazhi u kopjua', sms:'Hap te Mesazhet', fallback:'Zgjidh mesazhin më poshtë për ta kopjuar.',
  compose:'Përgatit mesazhin', edit:'Ndrysho të dhënat', prepared:'Kërkesa <em>jote</em>', messageInfo:'Dërgo mesazhin me SMS ose kopjoje në Instagram. Datat i konfirmon vetëm hoteli.',
  greet:'Përshëndetje Global Hotel & Events, a mund të më informoni për datat e lira dhe çmimet', for:'për', on:'më', people:'mysafirë', stay:'net',
  studio:'Salla e takimeve', grand:'Salla e konferencave', garden:'Kopshti i eventeve', room:'Dhomë hoteli',
  studioCaption:'Punëtori, trajnime dhe takime', grandCaption:'Konferenca dhe dasma të vogla', gardenCaption:'Dasma dhe festa në natyrë', roomCaption:'Qëndrim në hotel',
  studioText:'Mblidh ekipin rreth një tavoline për takime ose provo rreshta me tavolina për trajnime.',
  grandText:'Krahaso renditjen për prezantime me tavolinat e rrumbullakëta për një dasmë të vogël ose festë private.',
  gardenText:'Përfytyro kopshtin me tavolina për darkë ose me një korridor mes rreshtave të karrigeve për një ceremoni.',
  gardenAlt:'Tavolinat e dasmës në oborr nën dritat e varura', grandAlt:'Tavolina të rrumbullakëta me mbulesa të zeza dhe karrige gri mes shtyllave me ndriçim',
  studioAlt:'Tavolinë e gjatë në një sallë me panele druri', roomAlt:'Vizualizim i dhomës së hotelit me krevat dopio, ndriçim të butë dhe dru natyral',
  roomTour:'Shembull i një dhome hoteli. Na kontakto për të konfirmuar llojin e dhomës dhe pajisjet për qëndrimin tënd.',
  gardenTour:'Planimetria dhe dekorimi i kopshtit janë ilustrues. Pyet për organizimin në natyrë në datën tënde.',
  banquet:'Banket', ceremony:'Ceremoni', theatre:'Teatër', boardroom:'Mbledhje', classroom:'Trajnim',
  layout:'Renditja e ulëseve', tour:'Vizitë 3D', view:'Shih në 3D', choose:'Zgjidh hapësirën', model:'Modeli 3D', inside:'Brenda', photo:'Foto', plan:'Nga lart', look:'Tërhiq për të parë përreth', hint:'Tërhiq për ta rrotulluar · Zmadho me dy gishta ose me maus',
  reset:'Rikthe pamjen', zoomIn:'Zmadho', zoomOut:'Zvogëlo', rotate:'Rrotullo pamjen', modelNote:'Model ilustrues · Përmasat dhe vendet janë të përafërta.',
  loading:'Duke përgatitur hapësirën…', unavailable:'Për pamjen 3D duhen interneti dhe WebGL. Krahaso planet këtu.', scene:'Model arkitektonik. Përdor shigjetat për ta rrotulluar, plus dhe minus për zmadhim dhe 0 për ta rikthyer.',
  renderNote:'Vizualizim', chooseDate:'Zgjidh datën e sotme ose një datë në të ardhmen.'
 }
}

Object.assign(languages.en,{
 motto:'Your moments. Our elegance.', tourRing:'EXPLORE IN 3D', planVisit:'Plan your event',
 tourCaption:'Virtual tour', gallerySource:'From Instagram', sit:'Seating preference', guided:'Look around', auto:'Play slideshow', stop:'Pause slideshow',
 book:'Enquire now', occasion:'Occasion', activities:['Wedding','Private celebration','Conference','Workshop','Meeting','Other'],
 note:'Additional requests', noteExample:'Room needs, preferred time or a special request…',
 roomLabel:'Guest room · Concept model', link:'Copy link to this view', linkCopied:'Link copied', fill:'Full view', shrink:'Exit full view',
 stayView:'Sample layout', compare:'Compare spaces', eventCopy:'Select a venue to try its seating arrangements in 3D.',
 livePhoto:'Hotel photograph', atGlobal:'At Global', enquireLayout:'Ask about this layout',
 gardenImage:'The event garden', indoorImage:'Private event setting', choosePhoto:'View photograph',
 layoutsHint:'Try a layout', press:'Visit the original post', resetMotion:'Stop rotating', motion:'Auto-rotate',
 planLabel:'Create an enquiry', gettingHere:'Find us in Prishtina', openMap:'Open in Google Maps',
 sources:'Global Hotel & Events on Instagram', directCall:'Call the hotel'
})
Object.assign(languages.sq,{
 motto:'Momentet tuaja. Eleganca jonë.', tourRing:'EKSPLORO NË 3D', planVisit:'Planifiko eventin',
 tourCaption:'Tur virtual', gallerySource:'Nga Instagrami', sit:'Renditja e preferuar', guided:'Shiko përreth', auto:'Luaj prezantimin', stop:'Ndalo prezantimin',
 book:'Na kontaktoni', occasion:'Lloji i eventit', activities:['Dasmë','Festë private','Konferencë','Punëtori','Takim','Tjetër'],
 note:'Kërkesa të tjera', noteExample:'Dhoma për mysafirët, orari ose një kërkesë e veçantë…',
 roomLabel:'Dhomë hoteli · Model ilustrues', link:'Kopjo lidhjen e pamjes', linkCopied:'Lidhja u kopjua', fill:'Pamje e plotë', shrink:'Mbyll pamjen e plotë',
 stayView:'Model ilustrues', compare:'Krahaso hapësirat', eventCopy:'Zgjidh një hapësirë për të provuar renditjen e ulëseve në 3D.',
 livePhoto:'Foto nga hoteli', atGlobal:'Në Global', enquireLayout:'Pyet për këtë renditje',
 gardenImage:'Kopshti i eventeve', indoorImage:'Pritje private', choosePhoto:'Shih fotografinë',
 layoutsHint:'Provo renditjen', press:'Shih postimin origjinal', resetMotion:'Ndalo rrotullimin', motion:'Rrotullim automatik',
 planLabel:'Përgatit kërkesën', gettingHere:'Na gjeni në Prishtinë', openMap:'Hap në Google Maps',
 sources:'Global Hotel & Events në Instagram', directCall:'Telefono hotelin'
})

const reel='https://www.facebook.com/reel/1758114325830566'
Object.assign(languages.en,{film:'Watch the film on Facebook',seal:'WATCH THE FILM  ✦  GLOBAL EVENTS  ✦  ',find:'Find us',boardroom:'U-shaped',studioText:'Try a U-shaped table for discussion, or rows of desks for training sessions.',gardenText:'Follow the aisle across the water and choose between dinner tables and seats for a ceremony.'})
Object.assign(languages.sq,{film:'Shih videon në Facebook',seal:'SHIH VIDEON  ✦  GLOBAL EVENTS  ✦  ',find:'Na gjeni',boardroom:'Në formë U',studioText:'Eksploro tavolinat në formë U për diskutime ose rreshtat për trajnime.',gardenText:'Ndiq shtegun mbi ujë dhe zgjidh tavolinat për darkë ose ulëset për ceremoni.'})

Object.assign(languages.en,{allFilter:'All photos',eventsFilter:'Events',stayFilter:'Hotel',roomImg:'A double bed, white pillows, bedside lamps and a channelled headboard',meetingImg:'U-shaped oak tables with black chairs edged in gold',poolImg:'A candlelit mirrored aisle over the garden pool'})
Object.assign(languages.sq,{allFilter:'Të gjitha',eventsFilter:'Eventet',stayFilter:'Hoteli',roomImg:'Krevat dopio me jastëkë të bardhë dhe ndriçim të ngrohtë',meetingImg:'Tavolina lisi në formë U dhe karrige të zeza me skaje të arta',poolImg:'Shtegu me qirinj mbi pishinën e kopshtit'})

for(const t of Object.values(languages)){ t.roomAlt=t.roomImg; t.studioAlt=t.meetingImg; if(highlights.garden==='pool')t.gardenAlt=t.poolImg }

layouts.arrival=['default']
layouts.lobby=['default']
highlights.arrival='post3'
Object.assign(languages.en,{
 arrival:'Hotel entrance',arrivalAlt:'The red carpet and path lighting outside Global Hotel',
 arrivalText:'Walk straight through the entrance to the garden. The conference hall is on your left. The meeting room and guest room are on your right.',
 lobby:'Hotel corridor',lobbyText:'Follow the brass inlay to the garden. Walk towards any door to open it, or pick a destination on the map.',
 inside:'Walk',fullTour:'Tour the hotel',map:'Map',walkTo:'Walk to',free:'Free walk',allStops:'Walk the full route',endRoute:'End route',
 look:'WASD to walk · Drag to look · Doors open as you approach',touchWalk:'Use the pad to walk · Drag to look · Doors open automatically',
 walkingNote:'Illustrative 3D model. Room positions, connecting corridors and distances are approximate.',
 arrivalEnquiry:'Plan a visit',movePad:'Drag to move',
 scene:'Interactive hotel. Walk with WASD or the arrow keys. Drag to look around. Doors open when you approach. Use the map to walk to a destination.'
})
Object.assign(languages.sq,{
 arrival:'Hyrja e hotelit',arrivalAlt:'Tapeti i kuq dhe ndriçimi i shtegut përpara hotelit Global',
 arrivalText:'Ec drejt nëpër hyrje për në kopsht. Salla e konferencave është majtas, ndërsa salla e takimeve dhe dhoma e hotelit janë djathtas.',
 lobby:'Korridori i hotelit',lobbyText:'Ndiq vijat e arta deri në kopsht. Afrohu te një derë për ta hapur ose zgjidh destinacionin në hartë.',
 inside:'Ecje',fullTour:'Vizito hotelin',map:'Harta',walkTo:'Ec drejt',free:'Ecje e lirë',allStops:'Ndiq të gjithë turin',endRoute:'Ndalo turin',
 look:'Ec me WASD · Tërhiq për të parë përreth · Dyert hapen kur afrohesh',touchWalk:'Lëviz me komandën · Tërhiq për të parë përreth · Dyert hapen vetë',
 walkingNote:'Model ilustrues 3D. Vendosja e dhomave, korridoret dhe distancat janë të përafërta.',
 arrivalEnquiry:'Planifiko vizitën',movePad:'Tërhiq për të lëvizur',
 scene:'Model interaktiv. Lëviz me WASD ose me shigjetat. Tërhiq për të parë përreth. Dyert hapen kur afrohesh. Zgjidh destinacionin në hartë.'
})
Object.assign(languages.en,{
 motto:'Garden weddings, business gatherings and a quiet place to stay in Prishtina.',
 gardenText:'Walk down a mirrored aisle over the pool to a courtyard lit by chandeliers and strings of lights.',
 grandText:'Set the hall for a presentation, or gather around flower-lined tables for a wedding dinner.',
 studioText:'Bring your team together around oak tables, with space for discussion or a training session.',
 roomText:'Soft lighting, warm walnut and a glass-enclosed bathroom. Settle in after a day of meetings or stay a little longer after the last dance.',
 viewAll:'See all photos', showLess:'Show fewer', seeSpaces:'Explore the spaces', askDate:'Ask about dates', shortEnquire:'Enquire',
 detailsLabel:'Choose how to explore', jumpPhoto:'View photo', roomGallery:'View room photos', photoTour:'Tour this space',
 contactCopy:'Speak with our team about your dates, a garden ceremony or a room for the night.', directions:'Get directions',
 helpLabel:'Before your visit', helpTitle:'Good to <em>know</em>', visit:'Arrange a visit', sendRequest:'Send an enquiry',
 questions:[
  ['Can I see the venue before booking?', 'Call our team or send an enquiry with the space and date you have in mind. We’ll arrange a time for you to visit.'],
  ['Which space suits my event?', 'The garden is outdoors, with a pool and a mirrored aisle. The conference hall suits indoor dinners and presentations. For workshops and training, try the meeting room. Share your guest count so we can confirm the fit.'],
  ['Can our guests stay at the hotel?', 'Yes. Include the number of guests, rooms and nights in your event enquiry so our team can check availability for the whole group.'],
  ['How do I confirm a reservation?', 'Send your preferred dates by message or call us. The hotel will confirm availability, pricing and the next steps directly. Preparing a message here does not reserve a date.']
 ]
})
Object.assign(languages.sq,{
 motto:'Dasma në kopsht, takime biznesi dhe një vend i qetë për të qëndruar në Prishtinë.',
 gardenText:'Ndiq shtegun mbi pishinë drejt oborrit të ndriçuar nga llambadarët dhe vargjet e dritave.',
 grandText:'Zgjidh një renditje për prezantime ose mblidh të ftuarit rreth tavolinave me lule për darkën e dasmës.',
 studioText:'Mblidh ekipin rreth tavolinave të lisit për diskutime ose trajnime.',
 roomText:'Ndriçim i butë, dru arre dhe banjë e ndarë me xham. Pusho pas një dite me takime ose qëndro pak më gjatë pas vallëzimit të fundit.',
 viewAll:'Shih të gjitha fotot',showLess:'Shfaq më pak',seeSpaces:'Zbulo hapësirat',askDate:'Pyet për datat',shortEnquire:'Kontakto',
 detailsLabel:'Zgjidh si t’i shohësh',jumpPhoto:'Shih foton',roomGallery:'Fotot e dhomave',photoTour:'Vizito hapësirën',
 contactCopy:'Bisedo me ekipin tonë për datat, një ceremoni në kopsht ose një natë në hotel.', directions:'Si të vish',
 helpLabel:'Para vizitës', helpTitle:'Pyetje të <em>shpeshta</em>',visit:'Planifiko vizitën',sendRequest:'Dërgo kërkesë',
 questions:[
  ['A mund ta vizitoj hapësirën para rezervimit?', 'Na telefono ose na shkruaj për hapësirën dhe datën që ke në mendje. Do të caktojmë së bashku një orar për vizitën.'],
  ['Cilën hapësirë të zgjedh për eventin tim?', 'Kopshti është në ambient të hapur me pishinë dhe shteg pasqyre. Salla e konferencave është e përshtatshme për darka dhe prezantime. Për punëtori dhe trajnime, zgjidh sallën e takimeve. Na trego numrin e të ftuarve për të konfirmuar kapacitetin.'],
  ['A mund të qëndrojnë të ftuarit në hotel?', 'Po. Në kërkesën për eventin shëno numrin e mysafirëve, dhomave dhe netëve që të kontrollojmë nëse ka dhoma të lira për gjithë grupin.'],
  ['Si e konfirmoj rezervimin?', 'Na dërgo datat e dëshiruara me mesazh ose na telefono. Hoteli do të konfirmojë datat e lira, çmimet dhe hapat e mëtejshëm. Përgatitja e mesazhit këtu nuk e rezervon datën.']
 ]
})
