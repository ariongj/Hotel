const instagram = 'https://www.instagram.com/globaleventsks/'
const facebook = 'https://www.facebook.com/p/Global-Hotel-61579776927993/'
const directions = 'https://www.google.com/maps/search/?api=1&query=Global+Events+Prishtina&query_place_id=ChIJmwC1UC2fVBMRYpeJ7cfma5A'
const phones = ['+383 44 817 817', '+383 49 455 865']
const venues = ['garden', 'grand', 'studio']
const spaces = [...venues, 'room']
const slides = ['hotel', ...spaces]
const layouts = {
  garden: ['banquet', 'ceremony'],
  grand: ['theatre', 'banquet'],
  studio: ['boardroom', 'classroom'],
  room: ['default']
}
const gallery = [
 ['salon','DharD_VvI3S','Private dinner','Darkë private'],
 ['grand','DecK5OwgnMV','Celebrations','Festa'],
 ['hotel','DfAUM5tRdND','Hotel entrance','Hyrja e hotelit'],
 ['studio','DhOHLs3PRuM','A gathering space','Takime'],
 ['garden','','Garden reception','Pritje në kopsht']
]

const languages = {
 en: {
  city:'Prishtina, Kosovo', home:'Home', spaces:'Event spaces', rooms:'Rooms', gallery:'Gallery', contact:'Contact',
  menu:'Menu', language:'Language', close:'Close', previous:'Previous', next:'Next', skip:'Skip to content',
  enquire:'Enquire now', discover:'Discover spaces', explore:'Explore in 3D', exterior:'Hotel exterior', concept:'Concept view',
  heroLabel:'Global Hotel and Events in Prishtina', heroAlt:'A view of the hotel entrance and garden at sunset',
  eventsLabel:'Global Events', eventHeading:'Our event <em>spaces</em>', grid:'Grid', list:'List',
  hotel:'Global Hotel', stayHeading:'Stay at <em>Global</em>', roomText:'Stay close to the celebration or settle in after a day of meetings. Explore a sample guest room, then ask our team about rooms and rates for your dates.',
  roomEnquire:'Enquire about a stay', guestroom:'Guest room',
  journal:'The gallery', galleryHeading:'A closer <em>look</em>', post:'View hotel photos', galleryLink:'Follow on Instagram',
  galleryCopy:'These images and 3D layouts are illustrations. See the hotel’s own photos on Instagram.',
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
  gardenAlt:'Garden reception tables with floral arrangements and evening lights',
  grandAlt:'Round tables with black linens and grey upholstered chairs between illuminated columns',
  studioAlt:'A conference table in a light meeting room with a wood-panelled wall',
  roomAlt:'A guest room concept with a double bed, soft lighting and natural wood',
  roomTour:'A sample bedroom arrangement. Please contact us to confirm the room type and furnishings for your stay.',
  gardenTour:'The garden layout and decoration are illustrative. Ask us about outdoor arrangements for your date.',
  banquet:'Banquet', ceremony:'Ceremony', theatre:'Theatre', boardroom:'Boardroom', classroom:'Classroom',
  layout:'Seating layout', tour:'3D tour', view:'View in 3D', choose:'Select a space', model:'3D model', inside:'Inside', photo:'Image', plan:'Top view', look:'Drag to look around', hint:'Drag to rotate · Scroll or pinch to zoom',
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
  hotel:'Global Hotel', stayHeading:'Qëndro në <em>Global</em>', roomText:'Qëndro pranë festës ose pusho pas një dite me takime. Eksploro një dhomë shembull dhe pyet ekipin tonë për dhomat e lira dhe çmimet për datat e tua.',
  roomEnquire:'Pyet për qëndrim', guestroom:'Dhomë hoteli',
  journal:'Galeria', galleryHeading:'Nga <em>afër</em>', post:'Fotografitë e hotelit', galleryLink:'Na ndiq në Instagram',
  galleryCopy:'Pamjet dhe modelet 3D janë ilustruese. Fotografitë e hotelit i gjeni në Instagram.',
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
  gardenAlt:'Tavolina në kopsht me lule dhe ndriçim në mbrëmje', grandAlt:'Tavolina të rrumbullakëta me mbulesa të zeza dhe karrige gri mes shtyllave me ndriçim',
  studioAlt:'Tavolinë në një sallë të ndriçuar me panele druri', roomAlt:'Vizualizim i dhomës së hotelit me krevat dopio, ndriçim të butë dhe dru natyral',
  roomTour:'Shembull i një dhome hoteli. Na kontakto për të konfirmuar llojin e dhomës dhe pajisjet për qëndrimin tënd.',
  gardenTour:'Planimetria dhe dekorimi i kopshtit janë ilustrues. Pyet për organizimin në natyrë në datën tënde.',
  banquet:'Banket', ceremony:'Ceremoni', theatre:'Teatër', boardroom:'Mbledhje', classroom:'Trajnim',
  layout:'Renditja e ulëseve', tour:'Vizitë 3D', view:'Shih në 3D', choose:'Zgjidh hapësirën', model:'Modeli 3D', inside:'Brenda', photo:'Imazh', plan:'Nga lart', look:'Tërhiq për të parë përreth', hint:'Tërhiq për ta rrotulluar · Zmadho me dy gishta ose me maus',
  reset:'Rikthe pamjen', zoomIn:'Zmadho', zoomOut:'Zvogëlo', rotate:'Rrotullo pamjen', modelNote:'Model ilustrues · Përmasat dhe vendet janë të përafërta.',
  loading:'Duke përgatitur hapësirën…', unavailable:'Për pamjen 3D duhen interneti dhe WebGL. Krahaso planet këtu.', scene:'Model arkitektonik. Përdor shigjetat për ta rrotulluar, plus dhe minus për zmadhim dhe 0 për ta rikthyer.',
  renderNote:'Vizualizim', chooseDate:'Zgjidh datën e sotme ose një datë në të ardhmen.'
 }
}
