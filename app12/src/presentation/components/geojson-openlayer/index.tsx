import React, { useState, useEffect, useRef } from 'react';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { GeoJSON as GeoJSONType } from 'geojson'
import OSM from 'ol/source/OSM';
import 'ol/ol.css';
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog';
import { Circle as CircleStyle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import MultiPoint from 'ol/geom/MultiPoint';
import Point from 'ol/geom/Point';
interface GeojsonRenderedDialogProps extends MainDialogProps {
	geoJSON?: GeoJSONType
}

const MapArea: React.FC<GeojsonRenderedDialogProps> = ({ geoJSON, ...props }) => {
	const open = props?.openCloseState[0]
	const [map, setMap] = useState<any>();
	const [coordinates, setCoordinates] = useState<any>();
	const geoJSONValue = new GeoJSON()?.readFeatures(geoJSON)
	const mapElement = useRef<any>();
	const mapRef = useRef();
	mapRef.current = map;

	const styles = [
		/* We are using two different styles for the polygons:
		 *  - The first style is for the polygons themselves.
		 *  - The second style is to draw the vertices of the polygons.
		 *    In a custom `geometry` function the vertices of a polygon are
		 *    returned as `MultiPoint` geometry, which will be used to render
		 *    the style.
		 */
		new Style({
			stroke: new Stroke({
				color: 'blue',
				width: 3,
			}),
			fill: new Fill({
				color: 'rgba(0, 0, 255, 0.1)',
			}),
		}),
		new Style({
			image: new CircleStyle({
				radius: 5,
				fill: new Fill({
					color: 'orange',
				}),
			}),
			geometry: function (feature: any) {
				// return the coordinates of the first ring of the polygon
				const coordinates = feature?.getGeometry()?.getCoordinates()[0];
				if (feature?.getGeometry()?.getType() === "Polygon") {
					return new MultiPoint(coordinates);
				}
			},
		}),
		new Style({
			image: new Icon({
				src: 'https://openlayers.org/en/v3.20.1/examples/data/icon.png',
				offset: [0, 0],
				opacity: 1,
				scale: 0.5,
			}),
			geometry: function (feature: any) {
				const points = feature?.getGeometry()?.getCoordinates()
				if (feature?.getGeometry()?.getType() === "Point") {
					return new Point(points)
				}
			},
		}),
	];

	useEffect(() => {
		// @ts-ignore
		const dataGeo = geoJSONValue?.filter(r => r?.getGeometry()?.getType() === "Polygon")[0]?.getGeometry()?.getCoordinates()[0][0]
		setCoordinates(dataGeo)
	}, [open, geoJSON])
	useEffect(() => {
		if (coordinates) {
			const source = new VectorSource({
				features: geoJSONValue,
			});
			const layer = new VectorLayer({
				source: source,
				style: styles,
			});
			const initialMap = new Map({
				target: mapElement.current,
				layers: [
					new TileLayer({
						source: new OSM(),
					}),
					layer
				],
				view: new View({
					projection: 'EPSG:4326',
					center: coordinates,
					zoom: 9,
				}),
			});
			setMap(initialMap);
		}
	}, [coordinates]);

	return (
		<MainDialog
			{...props}
			maxWidth={'md'}
		>
			<div style={{ height: '60vh', width: '100%' }} ref={mapElement} className="map-container" />
		</MainDialog>

	);
}

export default MapArea;