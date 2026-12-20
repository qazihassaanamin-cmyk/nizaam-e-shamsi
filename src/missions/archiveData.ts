export interface ArchivePhoto {
  id: string;
  caption: string;
  alt: string;
  credit: string;
  source: string;
  original: string;
  thumbnail: string;
  enlargement: string;
}

const photo = (frame: string, caption: string, alt: string): ArchivePhoto => ({
  id: `AS11-40-${frame}`,
  caption,
  alt,
  credit: "NASA / Neil Armstrong, Apollo 11",
  source: `https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=${frame}&mission=AS11&roll=40`,
  original: `https://eol.jsc.nasa.gov/DatabaseImages/ISD/highres/AS11/AS11-40-${frame}.JPG`,
  thumbnail: `/assets/archive/as11-40-${frame}-thumb.jpg`,
  enlargement: `/assets/archive/as11-40-${frame}-large.jpg`,
});

const landing = photo("5875", "Eagle at Tranquility Base, with Buzz Aldrin beside the flag during the moonwalk (after touchdown).", "Apollo 11 astronaut Buzz Aldrin beside the flag, with Eagle partially visible on the lunar surface.");
const surface = photo("5903", "Buzz Aldrin during the Apollo 11 moonwalk; Armstrong and the Lunar Module are reflected in his visor.", "Buzz Aldrin in his spacesuit on the Moon, with footprints and a long shadow.");
export const archiveByEvent: Partial<Record<string, ArchivePhoto[]>> = {
  "apollo-11-landing": [landing],
  "surface-work": [surface, landing],
};
