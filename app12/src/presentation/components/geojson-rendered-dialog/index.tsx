import MainDialog, { MainDialogProps } from '@components/main-dialog'
import React from 'react'
import { GeoJSON } from 'geojson'
import { useScript } from '@domain/utils/hooks/master'
import type from "google.maps"
import * as Config from '@root/Config'

interface GeojsonRenderedDialogProps extends MainDialogProps {
  geoJSON: GeoJSON
}

const GeojsonRenderedDialog: React.FC<GeojsonRenderedDialogProps> = ({ geoJSON, ...props }) => {

  useScript(`https://maps.google.com/maps/api/js?key=${Config.GOOGLE_MAP_API_KEY}`)
  const [coordinate, setCoordinate] = React.useState<any | null>(null)
  const refMap = React.useRef<HTMLDivElement | null>(null)
  const [customEvent, setCustomEvent] = React.useState<Event | null>(null)
  const open = props.openCloseState[0]

  React.useEffect(() => {
    const event = new Event('build')
    if (open) {
      setCustomEvent(event)
    }
    if (!open) {
      window.removeEventListener('build', () => { })
    }
  }, [open])

  React.useEffect(() => {
    if (geoJSON) {
      if (geoJSON.type === 'FeatureCollection') {
        if (geoJSON.features[0].geometry.type === 'Polygon') {
          const cs = geoJSON.features[0].geometry.coordinates
          setCoordinate(cs[0][0])
        }
        if (geoJSON.features[0].geometry.type === 'GeometryCollection') {

        }
      }
      if (geoJSON.type === 'GeometryCollection') {

      }
      if (geoJSON.type === 'Feature') {

      }
    }
  }, [geoJSON])

  React.useEffect(() => {
    if (coordinate && open) {
      const initialize = () => {
        setTimeout(() => {
          const mapProp = {
            zoom: 11,
            center: new google.maps.LatLng((coordinate && coordinate[1]) || 40.75597, (coordinate && coordinate[0]) || -73.974228),
            mapTypeId: google.maps.MapTypeId.ROADMAP
          }

          const map = new google.maps.Map(refMap.current as HTMLElement, mapProp)
          map.data.addGeoJson(geoJSON)
        }, 500)
      }

      window.addEventListener('build', () => { })
      google.maps.event.addDomListener(window, 'build', initialize)

      if (customEvent) {
        window.dispatchEvent(customEvent)
      }
    }
  }, [coordinate, open])

  return (
    <MainDialog
      {...props}
      maxWidth={'md'}
    >
      <div id={'mapRender'} ref={refMap} style={{ width: '100%', height: '500px' }}>
        <span>Loading</span>
      </div>
    </MainDialog>
  )
}

export default GeojsonRenderedDialog