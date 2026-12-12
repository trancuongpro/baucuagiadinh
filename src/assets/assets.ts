import { SymbolId } from '../types/game';

import boardMatImg from './images/board_mat.png';
import cellNaiImg from './images/cell_nai.png';
import cellBauImg from './images/cell_bau.png';
import cellGaImg from './images/cell_ga.png';
import cellCaImg from './images/cell_ca.png';
import cellCuaImg from './images/cell_cua.png';
import cellTomImg from './images/cell_tom.png';
import childrenCourtyardImg from './images/dong_ho_children_courtyard_1797070481759.jpg';
import tetBannerImg from './images/dong_ho_tet_banner_1797070481378.jpg';
import nenBauCuaMusicUrl from './audio/nenbaucua.mp3';

export const STATIC_ASSETS = {
  boardMatImg,
  childrenCourtyardImg,
  tetBannerImg,
  nenBauCuaMusicUrl,
  symbolImages: {
    nai: cellNaiImg,
    bau: cellBauImg,
    ga: cellGaImg,
    ca: cellCaImg,
    cua: cellCuaImg,
    tom: cellTomImg,
  } as Record<SymbolId, string>,
};
